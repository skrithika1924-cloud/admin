export const ROLES = {
  SUPPORT: 'support',
  ADMIN: 'admin',
};

export const PERMISSIONS = {
  // Support modules
  SUPPORT_DASHBOARD: 'support:dashboard',
  QUERIES_MANAGE: 'queries:manage',
  REFUNDS_VIEW: 'refunds:view',
  REFUNDS_FORWARD: 'refunds:forward',
  REFUNDS_DECIDE: 'refunds:decide',
  VERIFICATION_SUPPORT: 'verification:support',
  VERIFICATION_APPROVE: 'verification:approve',
  OFFERS_VIEW: 'offers:view',
  OFFERS_MANAGE: 'offers:manage',
  ORDERS_SUPPORT: 'orders:support',
  ORDERS_MANAGE: 'orders:manage',
  COMMUNICATION_MANAGE: 'communication:manage',
  TICKETS_MANAGE: 'tickets:manage',
  ESCALATIONS_MANAGE: 'escalations:manage',
  FEEDBACK_MANAGE: 'feedback:manage',

  // Admin-only modules
  ADMIN_DASHBOARD: 'admin:dashboard',
  CUSTOMERS_MANAGE: 'customers:manage',
  RESTAURANTS_MANAGE: 'restaurants:manage',
  PARTNERS_MANAGE: 'partners:manage',
  FINANCE_VIEW: 'finance:view',
  PAYMENTS_VIEW: 'payments:view',
  DELIVERY_SETTINGS_MANAGE: 'delivery_settings:manage',
  COMMISSIONS_MANAGE: 'commissions:manage',
  STAFF_MANAGE: 'staff:manage',
  REPORTS_VIEW: 'reports:view',
  NOTIFICATIONS_MANAGE: 'notifications:manage',
  SETTINGS_MANAGE: 'settings:manage',
};

export const ROLE_PERMISSIONS = {
  [ROLES.SUPPORT]: [
    PERMISSIONS.SUPPORT_DASHBOARD,
    PERMISSIONS.QUERIES_MANAGE,
    PERMISSIONS.REFUNDS_VIEW,
    PERMISSIONS.REFUNDS_FORWARD,
    PERMISSIONS.VERIFICATION_SUPPORT,
    PERMISSIONS.OFFERS_VIEW,
    PERMISSIONS.ORDERS_SUPPORT,
    PERMISSIONS.COMMUNICATION_MANAGE,
    PERMISSIONS.TICKETS_MANAGE,
    PERMISSIONS.ESCALATIONS_MANAGE,
    PERMISSIONS.FEEDBACK_MANAGE,
  ],
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
};

export const hasPermission = (user, permission) => {
  if (!user || !user.role) return false;
  const rolePerms = ROLE_PERMISSIONS[user.role] || [];
  if (Array.isArray(user.permissions) && user.permissions.length > 0) {
    return user.permissions.includes(permission) || user.role === ROLES.ADMIN;
  }
  return rolePerms.includes(permission);
};

export const hasAnyPermission = (user, permissions = []) => {
  return permissions.some((p) => hasPermission(user, p));
};

export const getHomeRouteForRole = (role) => {
  if (role === ROLES.ADMIN) return '/admin/dashboard';
  if (role === ROLES.SUPPORT) return '/support/dashboard';
  return '/';
};

export const getLoginRouteForRole = (role) => {
  if (role === ROLES.ADMIN) return '/admin/login';
  return '/support/login';
};
