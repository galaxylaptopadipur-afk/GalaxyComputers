import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { AuthUser } from '@/lib/auth/IAuthService';
import { authService } from '@/lib/auth/authService';
import { adminRepository, customerAccessRepository } from '@/lib/database/repositories';

interface AuthContextType {
  user: AuthUser | null;
  isAdmin: boolean;
  isAuthorizedCustomer: boolean;
  isLoading: boolean;
  signIn: (email: string, password?: string) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  signUp: (email: string, password?: string, displayName?: string) => Promise<{ success: boolean; needsEmailConfirmation?: boolean; error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshPermissions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthorizedCustomer, setIsAuthorizedCustomer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkPermissions = useCallback(async (currentUser: AuthUser | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      setIsAuthorizedCustomer(false);
      return;
    }

    try {
      // Check admin status
      const adminStatus = await adminRepository.isAdmin(currentUser.id);
      setIsAdmin(adminStatus);

      // Check customer price authorization status
      const customerStatus = await customerAccessRepository.checkStatus(currentUser.email, currentUser.id);
      setIsAuthorizedCustomer(customerStatus);
    } catch {
      setIsAdmin(false);
      setIsAuthorizedCustomer(false);
    }
  }, []);

  const refreshPermissions = useCallback(async () => {
    await checkPermissions(user);
  }, [checkPermissions, user]);

  useEffect(() => {
    // Initial fetch
    let mounted = true;
    authService.getCurrentUser().then(async (initialUser) => {
      if (mounted) {
        setUser(initialUser);
        await checkPermissions(initialUser);
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const unsubscribe = authService.onAuthStateChange(async (updatedUser) => {
      if (mounted) {
        setUser(updatedUser);
        await checkPermissions(updatedUser);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [checkPermissions]);

  const signIn = async (email: string, password?: string) => {
    setIsLoading(true);
    const result = await authService.signIn(email, password);
    if (result.error) {
      setIsLoading(false);
      return { success: false, error: result.error };
    }
    setUser(result.user);
    await checkPermissions(result.user);
    setIsLoading(false);
    return { success: true, user: result.user };
  };

  const signUp = async (email: string, password?: string, displayName?: string) => {
    setIsLoading(true);
    const result = await authService.signUp(email, password, displayName);
    if (result.error) {
      setIsLoading(false);
      return { success: false, error: result.error };
    }
    if (result.needsEmailConfirmation) {
      setIsLoading(false);
      return { success: true, needsEmailConfirmation: true };
    }
    setUser(result.user);
    await checkPermissions(result.user);
    setIsLoading(false);
    return { success: true };
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    return authService.changePassword(currentPassword, newPassword);
  };

  const signOut = async () => {
    setIsLoading(true);
    await authService.signOut();
    setUser(null);
    setIsAdmin(false);
    setIsAuthorizedCustomer(false);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isAuthorizedCustomer,
        isLoading,
        signIn,
        signUp,
        changePassword,
        signOut,
        refreshPermissions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
