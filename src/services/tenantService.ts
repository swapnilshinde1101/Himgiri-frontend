import api from './api';
import type {
  ApiResponse,
  AuthUser,
  AdminRole,
  BrandingSettings,
  CreateTenantRequest,
  OrganizationStatus,
  PaymentSettings,
  PlatformDashboard,
  PlatformSettings,
  PlatformTenantDetail,
  PlatformTenantSummary,
  PublicPlatformBranding,
  PublicTenantInfo,
  TenantSubscriptionAuditLog,
  TenantUsage,
  UpdatePaymentSettingsRequest,
  UpdatePlatformSettingsRequest,
  UpdateTenantRequest,
  UpdateWhatsAppSettingsRequest,
  WhatsAppSettings,
} from '../types';

function normalizeUserRole(user: AuthUser): AuthUser {
  if (typeof user.role === 'number') {
    const roleMap: Record<number, AdminRole> = {
      0: 'SuperAdmin',
      1: 'InventoryManager',
      2: 'OrderManager',
    };
    user.role = roleMap[user.role] || 'OrderManager';
  }
  return user;
}

export const tenantService = {
  resolvePublicTenant: async (params: { slug?: string; host?: string }): Promise<PublicTenantInfo> => {
    const query = new URLSearchParams();
    if (params.slug) query.set('slug', params.slug);
    if (params.host) query.set('host', params.host);

    const { data } = await api.get<ApiResponse<PublicTenantInfo>>(
      `/public/tenants/resolve?${query.toString()}`,
      { skipGlobalToast: true, skipAuthRefresh: true, skipTenantHeader: true }
    );
    if (data.statusCode !== 200 || !data.data) {
      throw new Error(data.message || 'Store not found.');
    }
    return data.data;
  },

  getPublicPlatformBranding: async (): Promise<PublicPlatformBranding> => {
    const { data } = await api.get<ApiResponse<PublicPlatformBranding>>(
      '/public/platform-branding',
      { skipGlobalToast: true, skipAuthRefresh: true, skipTenantHeader: true }
    );
    if (data.statusCode !== 200 || !data.data) {
      throw new Error(data.message || 'Failed to load platform branding.');
    }
    return data.data;
  },

  switchOrganization: async (organizationId: string): Promise<AuthUser> => {
    const { data } = await api.post<ApiResponse<AuthUser>>('/auth/switch-organization', {
      organizationId,
    });
    if (data.statusCode !== 200 || !data.data) {
      throw new Error(data.message || 'Failed to switch organization.');
    }
    return normalizeUserRole(data.data);
  },

  getUsage: async (): Promise<TenantUsage> => {
    const { data } = await api.get<ApiResponse<TenantUsage>>('/tenant/usage');
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load plan usage.');
    return data.data;
  },

  getBrandingSettings: async (): Promise<BrandingSettings> => {
    const { data } = await api.get<ApiResponse<BrandingSettings>>('/branding-settings');
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load branding.');
    return data.data;
  },

  updateBrandingSettings: async (payload: BrandingSettings): Promise<BrandingSettings> => {
    const { data } = await api.put<ApiResponse<BrandingSettings>>('/branding-settings', payload);
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to save branding.');
    return data.data;
  },

  getPaymentSettings: async (): Promise<PaymentSettings> => {
    const { data } = await api.get<ApiResponse<PaymentSettings>>('/payment-settings');
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load payment settings.');
    return data.data;
  },

  updatePaymentSettings: async (payload: UpdatePaymentSettingsRequest): Promise<PaymentSettings> => {
    const { data } = await api.put<ApiResponse<PaymentSettings>>('/payment-settings', payload);
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to save payment settings.');
    return data.data;
  },

  getWhatsAppSettings: async (): Promise<WhatsAppSettings> => {
    const { data } = await api.get<ApiResponse<WhatsAppSettings>>('/whatsapp-settings');
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load WhatsApp settings.');
    return data.data;
  },

  updateWhatsAppSettings: async (payload: UpdateWhatsAppSettingsRequest): Promise<WhatsAppSettings> => {
    const { data } = await api.put<ApiResponse<WhatsAppSettings>>('/whatsapp-settings', payload);
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to save WhatsApp settings.');
    return data.data;
  },

  platform: {
    getDashboard: async (): Promise<PlatformDashboard> => {
      const { data } = await api.get<ApiResponse<PlatformDashboard>>('/platform/dashboard');
      if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load platform dashboard.');
      return data.data;
    },

    getSettings: async (): Promise<PlatformSettings> => {
      const { data } = await api.get<ApiResponse<PlatformSettings>>('/platform/settings');
      if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load platform settings.');
      return data.data;
    },

    updateSettings: async (payload: UpdatePlatformSettingsRequest): Promise<PlatformSettings> => {
      const { data } = await api.put<ApiResponse<PlatformSettings>>('/platform/settings', payload);
      if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to save platform settings.');
      return data.data;
    },

    getTenants: async (): Promise<PlatformTenantSummary[]> => {
      const { data } = await api.get<ApiResponse<PlatformTenantSummary[]>>('/platform/tenants');
      if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to fetch organizations.');
      return data.data;
    },

    getTenant: async (id: string): Promise<PlatformTenantDetail> => {
      const { data } = await api.get<ApiResponse<PlatformTenantDetail>>(`/platform/tenants/${id}`);
      if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to fetch organization.');
      return data.data;
    },

    createTenant: async (payload: CreateTenantRequest): Promise<PlatformTenantDetail> => {
      const { data } = await api.post<ApiResponse<PlatformTenantDetail>>('/platform/tenants', payload);
      if ((data.statusCode !== 200 && data.statusCode !== 201) || !data.data) {
        throw new Error(data.message || 'Failed to create organization.');
      }
      return data.data;
    },

    updateTenant: async (id: string, payload: UpdateTenantRequest): Promise<void> => {
      await api.put(`/platform/tenants/${id}`, payload);
    },

    getAuditLogs: async (id: string): Promise<TenantSubscriptionAuditLog[]> => {
      const { data } = await api.get<ApiResponse<TenantSubscriptionAuditLog[]>>(`/platform/tenants/${id}/audit-logs`);
      if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to fetch audit logs.');
      return data.data;
    },

    updateStatus: async (id: string, status: OrganizationStatus, isActive = true, reason?: string): Promise<void> => {
      await api.post(`/platform/tenants/${id}/status`, { status, isActive, reason });
    },

    verifyDomain: async (id: string, isVerified: boolean): Promise<void> => {
      await api.post(`/platform/tenants/${id}/verify-domain`, { isVerified });
    },

    impersonate: async (id: string): Promise<AuthUser> => {
      const { data } = await api.post<ApiResponse<AuthUser>>(`/platform/tenants/${id}/impersonate`);
      if (data.statusCode !== 200 || !data.data) {
        throw new Error(data.message || 'Failed to switch into organization.');
      }
      return normalizeUserRole(data.data);
    },

    exitImpersonation: async (): Promise<AuthUser> => {
      const { data } = await api.post<ApiResponse<AuthUser>>('/platform/exit-impersonation');
      if (data.statusCode !== 200 || !data.data) {
        throw new Error(data.message || 'Failed to exit school workspace.');
      }
      return normalizeUserRole(data.data);
    },
  },
};
