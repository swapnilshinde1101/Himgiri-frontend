import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AuthUser } from '../types';
import { queryClient } from '../config/queryClient';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  setUser: (user: AuthUser) => void;
  switchSession: (user: AuthUser) => void;
  // A refresh only returns a new short-lived access token (the refresh token stays in an HttpOnly cookie).
  updateTokens: (token: string, expiresAt: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

function stripRefreshToken(user: AuthUser): AuthUser {
  const { refreshToken: _ignored, ...safeUser } = user;
  return safeUser;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      setUser: (user) => {
        const safeUser = stripRefreshToken(user);
        set({ user: safeUser, token: safeUser.token });
      },

      // Mandatory cache clear on org switch so zero stale queries from Tenant A bleed into Tenant B.
      switchSession: (user) => {
        queryClient.clear();
        const safeUser = stripRefreshToken(user);
        set({ user: safeUser, token: safeUser.token });
      },

      updateTokens: (token, expiresAt) => {
        const { user } = get();
        if (!user) return;
        set({
          user: { ...user, token, expiresAt },
          token,
        });
      },

      logout: () => {
        queryClient.clear();
        set({ user: null, token: null });
        // Zustand's synchronous set() above writes an empty shell via persist;
        // clearStorage() removes the key completely so nothing sees stale truthy JSON.
        useAuthStore.persist.clearStorage();
      },

      isAuthenticated: () => {
        // Client-side routing gate only (API enforces JWT + HttpOnly refresh cookie).
        // Presence of user metadata allows silent refresh via the HttpOnly cookie if the
        // short-lived 15-min access token expired across reloads; if the cookie itself is
        // expired/revoked, the next API call's failed refresh forces logout to /admin/login.
        return !!get().user;
      },
    }),
    {
      name: 'himgiri-auth-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
