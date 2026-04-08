'use client';

import { useCallback } from 'react';
import { authApi, ChangePasswordData, LoginData, RegisterData, UpdateProfileData } from '@/lib/api/auth';
import { useAuthStore } from '@/store/auth-store';
import type { Address, User } from '@/types';

type UserLike = User | { user: User } | undefined;

const extractUser = (payload: UserLike): User | null => {
  if (!payload) return null;
  if ('user' in payload && payload.user) return payload.user;
  return payload as User;
};

export function useAuth() {
  const { user, token, isAuthenticated, setAuth, clearAuth, updateUser } = useAuthStore();

  const login = useCallback(
    async (credentials: LoginData) => {
      const response = await authApi.login(credentials);
      if (response.success && response.data) {
        setAuth(response.data.user, response.data.token);
      }
      return response;
    },
    [setAuth]
  );

  const register = useCallback(
    async (payload: RegisterData) => {
      const response = await authApi.register(payload);
      if (response.success && response.data) {
        setAuth(response.data.user, response.data.token);
      }
      return response;
    },
    [setAuth]
  );

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const refreshUser = useCallback(async () => {
    const response = await authApi.getMe();
    if (response.success) {
      const resolved = extractUser(response.data as UserLike);
      if (resolved) {
        updateUser(resolved);
      }
      return resolved;
    }
    return null;
  }, [updateUser]);

  const saveProfile = useCallback(
    async (payload: UpdateProfileData) => {
      const response = await authApi.updateProfile(payload);
      if (response.success) {
        const resolved = extractUser(response.data as UserLike);
        if (resolved) {
          updateUser({
            ...(user || {}),
            ...resolved,
          } as User);
        }
      }
      return response;
    },
    [updateUser, user]
  );

  const changePassword = useCallback(async (payload: ChangePasswordData) => {
    return authApi.changePassword(payload);
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    return authApi.forgotPassword(email);
  }, []);

  const addAddress = useCallback(async (address: Omit<Address, '_id'>) => {
    const response = await authApi.addAddress(address);
    if (response.success && response.data && user) {
      updateUser({ ...user, addresses: response.data });
    }
    return response;
  }, [updateUser, user]);

  const updateAddress = useCallback(async (addressId: string, address: Partial<Address>) => {
    const response = await authApi.updateAddress(addressId, address);
    if (response.success && response.data && user) {
      updateUser({ ...user, addresses: response.data });
    }
    return response;
  }, [updateUser, user]);

  const deleteAddress = useCallback(async (addressId: string) => {
    const response = await authApi.deleteAddress(addressId);
    if (response.success && response.data && user) {
      updateUser({ ...user, addresses: response.data });
    }
    return response;
  }, [updateUser, user]);

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    refreshUser,
    saveProfile,
    changePassword,
    forgotPassword,
    addAddress,
    updateAddress,
    deleteAddress,
  };
}

export default useAuth;
