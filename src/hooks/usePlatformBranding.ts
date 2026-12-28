import { useQuery } from '@tanstack/react-query';
import { tenantService } from '../services/tenantService';
import type { PublicPlatformBranding } from '../types';

export const DEFAULT_PLATFORM_BRANDING: PublicPlatformBranding = {
  appName: 'KitFlow',
  tagline: 'School Kit Distribution Platform',
  logoUrl: null,
  faviconUrl: null,
  supportEmail: null,
  poweredByText: null,
};

export function getBrandInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'KF';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
  }
  const caps = cleaned.replace(/[^A-Z]/g, '');
  if (caps.length >= 2) {
    return caps.slice(0, 2);
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function usePlatformBranding() {
  const query = useQuery({
    queryKey: ['public-platform-branding'],
    queryFn: () => tenantService.getPublicPlatformBranding(),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const branding = query.data ?? DEFAULT_PLATFORM_BRANDING;
  return {
    branding,
    appName: branding.appName || DEFAULT_PLATFORM_BRANDING.appName,
    poweredByText: branding.poweredByText || branding.appName || DEFAULT_PLATFORM_BRANDING.appName,
    isLoading: query.isLoading,
  };
}
