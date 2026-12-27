import { create } from 'zustand';
import type { PublicTenantInfo } from '../types';

export type StorefrontStatus = 'idle' | 'loading' | 'resolved' | 'not_found' | 'suspended';

interface TenantState {
  storefrontTenant: PublicTenantInfo | null;
  storefrontSlug: string | null;
  storefrontStatus: StorefrontStatus;
  setStorefrontLoading: (slug: string | null) => void;
  setStorefrontTenant: (tenant: PublicTenantInfo) => void;
  setStorefrontStatus: (status: StorefrontStatus) => void;
  clearStorefront: () => void;
}

export const useTenantStore = create<TenantState>()((set) => ({
  storefrontTenant: null,
  storefrontSlug: null,
  storefrontStatus: 'idle',

  setStorefrontLoading: (slug) => {
    set({ storefrontSlug: slug, storefrontStatus: 'loading' });
  },

  setStorefrontTenant: (tenant) => {
    set({
      storefrontTenant: tenant,
      storefrontSlug: tenant.slug,
      storefrontStatus: tenant.status === 'Suspended' ? 'suspended' : 'resolved',
    });
  },

  setStorefrontStatus: (status) => {
    set((state) => ({
      storefrontStatus: status,
      storefrontTenant: status === 'not_found' ? null : state.storefrontTenant,
    }));
  },

  clearStorefront: () => {
    set({ storefrontTenant: null, storefrontSlug: null, storefrontStatus: 'idle' });
  },
}));
