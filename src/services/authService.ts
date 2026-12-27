import api from './api';
import type { LoginRequest, AuthUser, ApiResponse, AdminRole } from '../types';

export interface RefreshTokenResponse {
  token: string;
  expiresAt: string;
  activeOrganizationId?: string;
}

const CSRF_HEADERS = { 'X-Requested-With': 'XMLHttpRequest' };

export const authService = {
  login: async (request: LoginRequest): Promise<AuthUser> => {
    const { data } = await api.post<ApiResponse<AuthUser>>('/auth/login', request, {
      // A wrong password 401 here should never trigger a refresh attempt (there's no
      // session yet to refresh) — LoginPage shows its own error from the caught rejection.
      skipGlobalToast: true,
      skipAuthRefresh: true,
    });
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message ?? 'Login failed');

    // Normalize role if it comes back as a number (SmartData Standard)
    const user = data.data;
    if (typeof user.role === 'number') {
      const roleMap: Record<number, AdminRole> = {
        0: 'SuperAdmin',
        1: 'InventoryManager',
        2: 'OrderManager',
      };
      user.role = roleMap[user.role] || 'OrderManager';
    }

    return user;
  },

  // Uses the HttpOnly refresh cookie automatically sent via `withCredentials: true`.
  // `skipAuthRefresh` guarantees a failed refresh never tries to refresh itself.
  refresh: async (): Promise<RefreshTokenResponse> => {
    const { data } = await api.post<ApiResponse<RefreshTokenResponse>>(
      '/auth/refresh',
      {},
      {
        headers: CSRF_HEADERS,
        skipGlobalToast: true,
        skipAuthRefresh: true,
      }
    );
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message ?? 'Session expired.');
    return data.data;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post(
        '/auth/logout',
        {},
        {
          headers: CSRF_HEADERS,
          skipGlobalToast: true,
          skipAuthRefresh: true,
        }
      );
    } catch {
      // Best-effort — the client-side session is cleared regardless of whether this succeeds.
    }
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<string> => {
    const { data } = await api.post<ApiResponse<boolean>>(
      '/auth/change-password',
      { currentPassword, newPassword },
      { skipGlobalToast: true }
    );
    if (data.statusCode !== 200) throw new Error(data.message ?? 'Failed to change password.');
    return data.message ?? 'Password changed successfully. Please sign in again.';
  },
};
