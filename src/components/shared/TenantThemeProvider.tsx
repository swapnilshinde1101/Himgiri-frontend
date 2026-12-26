import React, { useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Store, ShieldAlert } from 'lucide-react';
import { tenantService } from '../../services/tenantService';
import { useTenantStore } from '../../store/tenantStore';
import { queryClient } from '../../config/queryClient';
import LoadingSpinner from './LoadingSpinner';

interface TenantThemeProviderProps {
  children: React.ReactNode;
}

/**
 * Resolves the active public storefront tenant from either the /s/:orgSlug route
 * parameter or the current hostname (subdomain / verified custom domain), applies
 * tenant brand CSS variables, and blocks rendering when missing or suspended.
 */
export default function TenantThemeProvider({ children }: TenantThemeProviderProps) {
  const { orgSlug } = useParams<{ orgSlug?: string }>();
  const {
    storefrontTenant,
    storefrontSlug,
    storefrontStatus,
    setStorefrontLoading,
    setStorefrontTenant,
    setStorefrontStatus,
  } = useTenantStore();

  useEffect(() => {
    let cancelled = false;
    const targetHost = window.location.host;
    const defaultSlug = import.meta.env.VITE_DEFAULT_TENANT_SLUG || 'himgiri';
    const isPlainLocalhost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    const resolvedKey = orgSlug || (isPlainLocalhost ? defaultSlug : null);

    // Avoid redundant refetch when the exact same tenant is already loaded
    if (
      storefrontStatus === 'resolved' &&
      storefrontTenant &&
      ((resolvedKey && storefrontTenant.slug === resolvedKey.toLowerCase()) ||
        (!resolvedKey && storefrontSlug === storefrontTenant.slug))
    ) {
      return;
    }

    const load = async () => {
      const previousSlug = useTenantStore.getState().storefrontSlug;
      setStorefrontLoading(resolvedKey);

      try {
        const tenant = await tenantService.resolvePublicTenant(
          resolvedKey ? { slug: resolvedKey } : { host: targetHost }
        );
        if (cancelled) return;

        if (previousSlug && previousSlug !== tenant.slug) {
          queryClient.clear();
        }
        setStorefrontTenant(tenant);

        // Apply CSS variables for white-label theming
        const root = document.documentElement;
        root.style.setProperty('--tenant-primary', tenant.branding.primaryColor || '#0F172A');
        root.style.setProperty('--tenant-secondary', tenant.branding.secondaryColor || '#4F46E5');
        root.style.setProperty('--tenant-accent', tenant.branding.accentColor || '#10B981');
      } catch (err: unknown) {
        if (cancelled) return;
        const status = axios.isAxiosError(err) ? err.response?.status : undefined;
        if (status === 403) {
          setStorefrontStatus('suspended');
        } else {
          setStorefrontStatus('not_found');
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [orgSlug]);

  if (storefrontStatus === 'loading' || storefrontStatus === 'idle') {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (storefrontStatus === 'not_found') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-10 max-w-md w-full text-center space-y-4">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center">
            <Store className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-black text-gray-900">Store Not Found</h1>
          <p className="text-sm text-gray-500">
            We couldn&apos;t find a school store at this address. Please check the link shared by your school.
          </p>
        </div>
      </div>
    );
  }

  if (storefrontStatus === 'suspended') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-10 max-w-md w-full text-center space-y-4">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-black text-gray-900">Store Temporarily Unavailable</h1>
          <p className="text-sm text-gray-500">
            This store is currently paused. Please contact your school administration for assistance.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{storefrontTenant?.branding.storefrontTitle || 'School Kit Store'}</title>
        {storefrontTenant?.branding.faviconUrl && (
          <link rel="icon" href={storefrontTenant.branding.faviconUrl} />
        )}
      </Helmet>
      {children}
    </>
  );
}
