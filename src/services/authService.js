import api, { USE_MOCK_FALLBACK } from './api';
import { dataService } from './dataService';
import { ROLES, ROLE_PERMISSIONS } from '../utils/permissions';

const MOCK_USERS = [
  {
    id: 'SUP-001',
    name: 'Ananya Sharma',
    email: 'support@oxro.com',
    password: 'Password@123',
    altPasswords: ['Support@123', 'support123'],
    role: ROLES.SUPPORT,
    title: 'Senior Support Specialist',
    department: 'Customer Operations',
    phone: '+91 98201 44510',
    permissions: ROLE_PERMISSIONS[ROLES.SUPPORT],
    idPermanent: true,
    mustChangePassword: false,
  },
  {
    id: 'SUP-002',
    name: 'Rohan Mehta',
    email: 'rohan.support@oxro.com',
    password: 'Password@123',
    altPasswords: ['Support@123'],
    role: ROLES.SUPPORT,
    title: 'Support Executive',
    department: 'Order Resolution',
    phone: '+91 98201 44511',
    permissions: ROLE_PERMISSIONS[ROLES.SUPPORT],
    idPermanent: true,
    mustChangePassword: false,
  },
  {
    id: 'ADM-001',
    name: 'Vikram Deshmukh',
    email: 'admin@oxro.com',
    password: 'Password@123',
    altPasswords: ['Admin@123', 'admin123'],
    role: ROLES.ADMIN,
    title: 'Platform Administrator',
    department: 'Executive Operations',
    phone: '+91 98200 10001',
    permissions: ROLE_PERMISSIONS[ROLES.ADMIN],
    idPermanent: true,
    mustChangePassword: false,
  },
];

const delay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

const buildMockToken = (user) => {
  const payload = btoa(
    JSON.stringify({ sub: user.id, role: user.role, exp: Date.now() + 8 * 3600 * 1000 })
  );
  return `qb.mock.${payload}`;
};

export const authService = {
  async login({ email, password, expectedRole, remember = true }) {
    const endpoint =
      expectedRole === ROLES.ADMIN ? '/auth/admin/login' : '/auth/support/login';

    try {
      const { data } = await api.post(endpoint, { email, password });
      if (!data?.user || !data?.token) {
        throw new Error('Backend returned incomplete auth payload.');
      }
      return {
        user: data.user,
        token: data.token,
        expiresAt:
          data.expiresAt ||
          Date.now() + (remember ? 7 * 24 : 8) * 60 * 60 * 1000,
        source: 'api',
      };
    } catch (error) {
      const status = error.response?.status;
      if (!USE_MOCK_FALLBACK) {
        if (status >= 400 && status < 500) {
          throw new Error(error.response?.data?.message || 'Invalid email or password.');
        }
        throw new Error('Unable to reach authentication server. Please try again.');
      }

      // When mock fallback is enabled, handle 404/network/timeout/incomplete responses
      // seamlessly AND check local demo + Admin-created staff accounts.
      await delay(300);
      const identifier = email.trim().toLowerCase();

      // 1. Check built-in seed users (by email or permanent ID)
      const builtInMatch = MOCK_USERS.find(
        (u) =>
          u.email.toLowerCase() === identifier ||
          u.id.toLowerCase() === identifier
      );

      if (builtInMatch) {
        if (expectedRole && builtInMatch.role !== expectedRole) {
          throw new Error(
            expectedRole === ROLES.ADMIN
              ? 'Access denied. Support accounts cannot sign in to the Admin Portal.'
              : 'Please use the Admin Portal to sign in with an Administrator account.'
          );
        }

        const validPassword =
          password === builtInMatch.password ||
          builtInMatch.altPasswords.includes(password);
        if (!validPassword) {
          throw new Error('Incorrect password. Please verify and try again.');
        }

        const { password: _p, altPasswords: _a, ...safeUser } = builtInMatch;
        return {
          user: safeUser,
          token: buildMockToken(safeUser),
          expiresAt: Date.now() + (remember ? 7 * 24 : 8) * 60 * 60 * 1000,
          source: 'mock',
        };
      }

      // 2. Check Admin-created staff / support team members (by Permanent ID or email)
      const staffList = dataService.getCollection('staff');
      const staffMatch = staffList.find(
        (s) =>
          s.id?.toLowerCase() === identifier ||
          s.email?.toLowerCase() === identifier
      );

      if (!staffMatch) {
        if (status >= 400 && status < 500 && status !== 404 && error.response?.data?.message) {
          throw new Error(error.response.data.message);
        }
        throw new Error('No account found with this ID or email address.');
      }

      if (staffMatch.status === 'Inactive') {
        throw new Error('This account has been deactivated. Contact your Administrator.');
      }

      const staffRole = staffMatch.portalRole === ROLES.ADMIN ? ROLES.ADMIN : ROLES.SUPPORT;
      if (expectedRole && staffRole !== expectedRole) {
        throw new Error(
          expectedRole === ROLES.ADMIN
            ? 'Access denied. Support Team accounts cannot sign in to the Admin Portal.'
            : 'Please use the Admin Portal to sign in with an Administrator account.'
        );
      }

      const hasCreatedOwnPassword = Boolean(staffMatch.passwordChangedOnce && staffMatch.customPassword);
      const validStaffPwd = hasCreatedOwnPassword
        ? password === staffMatch.customPassword
        : Boolean(staffMatch.tempPassword) && password === staffMatch.tempPassword;

      if (!validStaffPwd) {
        throw new Error(
          hasCreatedOwnPassword
            ? 'Incorrect password. Use the permanent password you created on first login.'
            : 'Incorrect one-time password. Please check the credentials issued by your Admin.'
        );
      }

      const safeUser = {
        id: staffMatch.id,
        idPermanent: true,
        name: staffMatch.name,
        email: staffMatch.email,
        role: staffRole,
        title: staffMatch.role,
        department: staffMatch.department,
        permissions: ROLE_PERMISSIONS[staffRole],
        mustChangePassword: Boolean(staffMatch.mustChangePassword),
        passwordChangedOnce: Boolean(staffMatch.passwordChangedOnce),
      };

      // Update last active timestamp
      dataService.updateItem('staff', staffMatch.id, {
        lastActive: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      });

      return {
        user: safeUser,
        token: buildMockToken(safeUser),
        expiresAt: Date.now() + (remember ? 7 * 24 : 8) * 60 * 60 * 1000,
        source: 'mock',
      };
    }
  },

  async completeFirstTimePassword({ userId, newPassword }) {
    try {
      const { data } = await api.post('/auth/first-time-password', {
        userId,
        newPassword,
      });
      return data;
    } catch {
      await delay(400);
      if (!newPassword || newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long.');
      }
      if (!/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
        throw new Error('Include at least one uppercase letter and one number.');
      }

      const staffList = dataService.getCollection('staff');
      const member = staffList.find((s) => s.id === userId);
      if (!member) {
        throw new Error('Staff account not found.');
      }
      if (member.passwordChangedOnce && !member.mustChangePassword) {
        throw new Error('One-time password setup has already been completed.');
      }
      if (member.tempPassword && newPassword === member.tempPassword) {
        throw new Error('Please choose a different password from your temporary password.');
      }

      dataService.updateItem('staff', userId, {
        customPassword: newPassword,
        tempPassword: '',
        mustChangePassword: false,
        passwordChangedOnce: true,
        passwordStatus: 'Password Set',
        lastActive: 'Active now',
      });

      dataService.appendAuditLog(
        member.name,
        `Completed one-time password setup (${userId})`,
        'Support Security'
      );

      return { success: true, message: 'Permanent password created successfully!' };
    }
  },

  async requestPasswordReset(email, portal = 'support') {
    try {
      const { data } = await api.post('/auth/forgot-password', { email, portal });
      return data;
    } catch (error) {
      if (!USE_MOCK_FALLBACK) {
        throw new Error(error.response?.data?.message || 'Unable to send reset link.');
      }
      await delay(600);
      if (!email || !email.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      return {
        success: true,
        message: `Password reset instructions sent to ${email}.`,
      };
    }
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // Safe to ignore when backend is offline in mock mode
    }
  },

  async changePassword({ currentPassword, newPassword }) {
    try {
      const { data } = await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      return data;
    } catch {
      await delay(400);
      if (newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters long.');
      }
      return { success: true, message: 'Password updated successfully.' };
    }
  },
};
