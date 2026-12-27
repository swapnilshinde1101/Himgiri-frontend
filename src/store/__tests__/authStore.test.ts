import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '../authStore';
import type { AuthUser } from '../../types';

const SAMPLE_USER: AuthUser = {
  token: 'jwt-access-1',
  refreshToken: 'secret-refresh-should-never-persist',
  name: 'Swapnil',
  email: 'admin@example.com',
  role: 'SuperAdmin',
  expiresAt: '2026-12-27T12:00:00Z',
  activeOrganizationId: 'org-1',
  activeOrganizationSlug: 'himgiri',
  activeOrganizationName: 'Himgiri Goods',
  isPlatformSuperAdmin: true,
};

describe('useAuthStore', () => {
  beforeEach(() => {
    sessionStorage.clear();
    useAuthStore.getState().logout();
  });

  it('strips refreshToken from state and sessionStorage on setUser', () => {
    useAuthStore.getState().setUser(SAMPLE_USER);

    expect(useAuthStore.getState().user?.refreshToken).toBeUndefined();
    const raw = sessionStorage.getItem('himgiri-auth-storage') ?? '';
    expect(raw).not.toContain('secret-refresh-should-never-persist');
    expect(raw).not.toContain('refreshToken');
    expect(useAuthStore.getState().isAuthenticated()).toBe(true);
  });

  it('strips refreshToken from state and sessionStorage on switchSession', () => {
    useAuthStore.getState().switchSession({
      ...SAMPLE_USER,
      activeOrganizationId: 'org-2',
      refreshToken: 'switched-secret-rt',
    });

    expect(useAuthStore.getState().user?.refreshToken).toBeUndefined();
    expect(sessionStorage.getItem('himgiri-auth-storage') ?? '').not.toContain('switched-secret-rt');
  });

  it('updates only access token and expiry on updateTokens', () => {
    useAuthStore.getState().setUser(SAMPLE_USER);
    useAuthStore.getState().updateTokens('jwt-access-2', '2026-12-27T13:00:00Z');

    expect(useAuthStore.getState().token).toBe('jwt-access-2');
    expect(useAuthStore.getState().user?.token).toBe('jwt-access-2');
    expect(useAuthStore.getState().user?.expiresAt).toBe('2026-12-27T13:00:00Z');
  });

  it('removes the sessionStorage key completely on logout', () => {
    useAuthStore.getState().setUser(SAMPLE_USER);
    expect(sessionStorage.getItem('himgiri-auth-storage')).not.toBeNull();

    useAuthStore.getState().logout();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('himgiri-auth-storage')).toBeNull();
  });
});
