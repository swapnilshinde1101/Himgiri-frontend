import api from './api';
import type {
  ApiResponse,
  CreatePlatformOperatorRequest,
  PagedPlatformResult,
  PlatformApiErrorLog,
  PlatformAuditLogItem,
  PlatformOperator,
  PlatformTenantIntegrationHealth,
  PlatformTenantStaff,
} from '../types';

export const platformOpsService = {
  getTenantHealth: async (orgId: string): Promise<PlatformTenantIntegrationHealth> => {
    const { data } = await api.get<ApiResponse<PlatformTenantIntegrationHealth>>(`/platform/tenants/${orgId}/health`);
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load integration health.');
    return data.data;
  },

  getTenantStaff: async (orgId: string): Promise<PlatformTenantStaff[]> => {
    const { data } = await api.get<ApiResponse<PlatformTenantStaff[]>>(`/platform/tenants/${orgId}/staff`);
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load staff.');
    return data.data;
  },

  unlockTenantStaff: async (orgId: string, userId: string): Promise<void> => {
    await api.post(`/platform/tenants/${orgId}/staff/${userId}/unlock`);
  },

  resetTenantStaffPassword: async (
    orgId: string,
    userId: string,
    newPassword: string,
    reason?: string
  ): Promise<void> => {
    await api.post(`/platform/tenants/${orgId}/staff/${userId}/reset-password`, {
      newPassword,
      reason: reason?.trim() || null,
    });
  },

  getErrorLogs: async (params: {
    organizationId?: string;
    statusCode?: number;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PagedPlatformResult<PlatformApiErrorLog>> => {
    const qs = new URLSearchParams();
    if (params.organizationId) qs.set('organizationId', params.organizationId);
    if (params.statusCode) qs.set('statusCode', String(params.statusCode));
    if (params.search?.trim()) qs.set('search', params.search.trim());
    qs.set('page', String(params.page ?? 1));
    qs.set('pageSize', String(params.pageSize ?? 25));

    const { data } = await api.get<ApiResponse<PagedPlatformResult<PlatformApiErrorLog>>>(`/platform/errors?${qs.toString()}`);
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load error logs.');
    return data.data;
  },

  getGlobalAuditLogs: async (params: {
    organizationId?: string;
    action?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PagedPlatformResult<PlatformAuditLogItem>> => {
    const qs = new URLSearchParams();
    if (params.organizationId) qs.set('organizationId', params.organizationId);
    if (params.action) qs.set('action', params.action);
    if (params.search?.trim()) qs.set('search', params.search.trim());
    qs.set('page', String(params.page ?? 1));
    qs.set('pageSize', String(params.pageSize ?? 25));

    const { data } = await api.get<ApiResponse<PagedPlatformResult<PlatformAuditLogItem>>>(`/platform/audit-logs?${qs.toString()}`);
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load audit logs.');
    return data.data;
  },

  getOperators: async (): Promise<PlatformOperator[]> => {
    const { data } = await api.get<ApiResponse<PlatformOperator[]>>('/platform/admins');
    if (data.statusCode !== 200 || !data.data) throw new Error(data.message || 'Failed to load platform operators.');
    return data.data;
  },

  createOperator: async (payload: CreatePlatformOperatorRequest): Promise<PlatformOperator> => {
    const { data } = await api.post<ApiResponse<PlatformOperator>>('/platform/admins', payload);
    if ((data.statusCode !== 200 && data.statusCode !== 201) || !data.data) {
      throw new Error(data.message || 'Failed to create operator.');
    }
    return data.data;
  },

  updateOperatorStatus: async (id: string, isActive: boolean, reason?: string): Promise<void> => {
    await api.post(`/platform/admins/${id}/status`, { isActive, reason: reason?.trim() || null });
  },
};
