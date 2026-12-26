import api from './api';
import type { ApiResponse } from '../types';

export interface VendorSettingsDto {
  id: string;
  companyName: string;
  gstin: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  invoicePrefix: string;
  lastInvoiceNumber: number;
  stateId: string | null;
  stateName: string | null;
  defaultLowStockThreshold: number;
}

export type UpdateVendorSettingsPayload = Omit<VendorSettingsDto, 'id' | 'lastInvoiceNumber' | 'stateName'>;

export const vendorSettingsService = {
  getSettings: async (): Promise<VendorSettingsDto | undefined> => {
    const { data } = await api.get<ApiResponse<VendorSettingsDto>>('/vendorsettings');
    return data.data;
  },

  updateSettings: async (payload: UpdateVendorSettingsPayload): Promise<ApiResponse<boolean>> => {
    const { data } = await api.put<ApiResponse<boolean>>('/vendorsettings', payload);
    return data;
  },
};
