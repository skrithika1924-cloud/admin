import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  getStoredSession,
  setStoredSession,
  clearStoredSession,
} from '../services/api';
import { authService } from '../services/authService';
import { hasPermission } from '../utils/permissions';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const session = getStoredSession();
    if (session?.expired) {
      toast.error('Your session has expired. Please sign in again.');
    } else if (session?.user && session?.token) {
      setUser(session.user);
      setToken(session.token);
    }
    setInitializing(false);
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      setToken(null);
      toast.error('Session expired. Please log in again.');
    };
    window.addEventListener('oxro:session-expired', handleExpired);
    return () => window.removeEventListener('oxro:session-expired', handleExpired);
  }, []);

  const login = useCallback(async ({ email, password, expectedRole, remember }) => {
    const result = await authService.login({
      email,
      password,
      expectedRole,
      remember,
    });
    const session = {
      user: result.user,
      token: result.token,
      expiresAt: result.expiresAt,
    };
    setStoredSession(session, remember);
    setUser(result.user);
    setToken(result.token);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    clearStoredSession();
    setUser(null);
    setToken(null);
    toast.success('Signed out successfully');
  }, []);

  const completeFirstTimePassword = useCallback(
    async (newPassword) => {
      if (!user?.id) throw new Error('No active user session.');
      await authService.completeFirstTimePassword({
        userId: user.id,
        newPassword,
      });
      const updatedUser = {
        ...user,
        mustChangePassword: false,
        passwordChangedOnce: true,
      };
      setUser(updatedUser);
      const currentSession = getStoredSession();
      if (currentSession && !currentSession.expired) {
        const keepInLocal = Boolean(localStorage.getItem('oxro_auth_session'));
        setStoredSession(
          { ...currentSession, user: updatedUser },
          keepInLocal
        );
      }
      return updatedUser;
    },
    [user]
  );

  const can = useCallback(
    (permission) => hasPermission(user, permission),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        initializing,
        login,
        logout,
        completeFirstTimePassword,
        can,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
