import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Plus,
  ExternalLink,
  LogIn,
  ShieldCheck,
  PauseCircle,
  PlayCircle,
  Globe,
  Users,
  ShoppingCart,
  Settings,
  ArrowLeft,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import { useAuthStore } from '../../store/authStore';
import type { OrganizationStatus, PlatformTenantSummary } from '../../types';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import ActionModal from '../../components/shared/ActionModal';
import QuotaUsageBar from '../../components/shared/QuotaUsageBar';
import CreateTenantModal from './CreateTenantModal';

const STATUS_BADGE: Record<OrganizationStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Trial: 'bg-blue-50 text-blue-700 border-blue-200',
  Suspended: 'bg-red-50 text-red-700 border-red-200',
};

export default function PlatformTenantsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const switchSession = useAuthStore((s) => s.switchSession);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Trial' | 'TrialExpired' | 'Suspended'>('ALL');
  const [planFilter, setPlanFilter] = useState<string>('ALL');
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    tenant: PlatformTenantSummary;
    nextStatus: OrganizationStatus;
  } | null>(null);
  const [statusReason, setStatusReason] = useState('');

  const { data: tenants = [], isLoading } = useQuery({
    queryKey: ['platform-tenants'],
    queryFn: () => tenantService.platform.getTenants(),
  });

  const planOptions = useMemo(
    () => Array.from(new Set(tenants.map((t) => t.planTier))).sort(),
    [tenants]
  );

  const filteredTenants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tenants.filter((t) => {
      if (q) {
        const match =
          t.name.toLowerCase().includes(q) ||
          t.slug.toLowerCase().includes(q) ||
          (t.customDomain && t.customDomain.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (statusFilter === 'TrialExpired') {
        if (!t.isTrialExpired) return false;
      } else if (statusFilter !== 'ALL' && t.status !== statusFilter) {
        return false;
      }
      if (planFilter !== 'ALL' && t.planTier !== planFilter) {
        return false;
      }
      return true;
    });
  }, [tenants, search, statusFilter, planFilter]);

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: OrganizationStatus; reason?: string }) =>
      tenantService.platform.updateStatus(id, status, true, reason),
    onSuccess: () => {
      toast.success('Organization status updated');
      qc.invalidateQueries({ queryKey: ['platform-tenants'] });
      qc.invalidateQueries({ queryKey: ['platform-dashboard'] });
    },
  });

  const domainMutation = useMutation({
    mutationFn: ({ id, isVerified }: { id: string; isVerified: boolean }) =>
      tenantService.platform.verifyDomain(id, isVerified),
    onSuccess: () => {
      toast.success('Custom domain verification updated');
      qc.invalidateQueries({ queryKey: ['platform-tenants'] });
    },
  });

  const handleImpersonate = async (tenant: PlatformTenantSummary) => {
    try {
      const updatedUser = await tenantService.platform.impersonate(tenant.id);
      switchSession(updatedUser);
      toast.success(`Entered ${tenant.name}`);
      navigate('/admin/dashboard');
    } catch {
      // Handled by api.ts interceptor
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/platform/dashboard')}
            className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-800 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Platform Overview
          </button>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <Building2 className="h-8 w-8 text-indigo-600" />
            Organizations
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Provision, monitor, suspend, and switch into school vendor workspaces.
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Organization
        </Button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by school name, slug, or custom domain..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Trial">Trial</option>
          <option value="TrialExpired">Trial Expired</option>
          <option value="Suspended">Suspended</option>
        </select>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Filter by plan"
        >
          <option value="ALL">All Plans</option>
          {planOptions.map((plan) => (
            <option key={plan} value={plan}>
              {plan}
            </option>
          ))}
        </select>
        <span className="text-xs font-bold text-gray-500 whitespace-nowrap">
          {filteredTenants.length} / {tenants.length}
        </span>
      </div>

      {filteredTenants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
          No organizations match your current filters.
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredTenants.map((tenant) => (
          <div
            key={tenant.id}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-black text-gray-900 truncate">{tenant.name}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-gray-500 font-medium">
                  <span className="font-mono bg-gray-100 px-2 py-0.5 rounded-md">/s/{tenant.slug}</span>
                  <span className="text-gray-300">•</span>
                  <span>{tenant.planTier}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                {tenant.isInTrialGracePeriod ? (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-amber-50 text-amber-800 border-amber-200">
                    Trial Grace
                  </span>
                ) : tenant.isTrialExpired ? (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-red-50 text-red-700 border-red-200">
                    Trial Expired
                  </span>
                ) : null}
                {tenant.isInOrderGracePeriod ? (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-amber-50 text-amber-800 border-amber-200">
                    Order Grace
                  </span>
                ) : tenant.isOrderQuotaExceeded ? (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-red-50 text-red-700 border-red-200">
                    {tenant.quotaHardStopEnabled ? 'Quota Blocked' : 'Soft Limit'}
                  </span>
                ) : null}
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                    STATUS_BADGE[tenant.status] || STATUS_BADGE.Active
                  }`}
                >
                  {tenant.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="font-bold text-gray-700">{tenant.staffCount}</span>
                <span className="text-gray-500">Active Staff</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                <ShoppingCart className="h-4 w-4 text-gray-400" />
                <span className="font-bold text-gray-700">{tenant.orderCount}</span>
                <span className="text-gray-500">Total Orders</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <QuotaUsageBar
                label="Orders this month"
                current={tenant.ordersThisMonth ?? 0}
                max={tenant.maxOrdersPerMonth}
              />
              <QuotaUsageBar
                label="Staff seats"
                current={tenant.staffCount}
                max={tenant.maxStaffUsers}
              />
            </div>

            {tenant.customDomain && (
              <div className="flex items-center justify-between gap-2 bg-indigo-50/60 border border-indigo-100 rounded-xl px-3 py-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Globe className="h-4 w-4 text-indigo-500 shrink-0" />
                  <span className="font-mono truncate text-gray-700">{tenant.customDomain}</span>
                  {tenant.isCustomDomainVerified && (
                    <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  )}
                </div>
                <button
                  onClick={() =>
                    domainMutation.mutate({
                      id: tenant.id,
                      isVerified: !tenant.isCustomDomainVerified,
                    })
                  }
                  className="text-indigo-700 font-bold hover:underline shrink-0"
                >
                  {tenant.isCustomDomainVerified ? 'Unverify' : 'Mark Verified'}
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => handleImpersonate(tenant)}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-2 rounded-xl transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" />
                Open Admin
              </button>

              <a
                href={`/s/${tenant.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-xl transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Storefront
              </a>

              <button
                onClick={() => navigate(`/platform/tenants/${tenant.id}`)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-2 rounded-xl transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
                Details
              </button>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                {(tenant.status === 'Trial' || tenant.status === 'Suspended') && (
                  <button
                    onClick={() => setPendingStatusChange({ tenant, nextStatus: 'Active' })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl transition-colors"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    {tenant.status === 'Trial' ? 'Activate Plan' : 'Activate'}
                  </button>
                )}
                {tenant.status !== 'Suspended' && (
                  <button
                    onClick={() => setPendingStatusChange({ tenant, nextStatus: 'Suspended' })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition-colors"
                  >
                    <PauseCircle className="h-3.5 w-3.5" />
                    Suspend
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      <CreateTenantModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={() => {
          setIsCreateOpen(false);
          qc.invalidateQueries({ queryKey: ['platform-tenants'] });
          qc.invalidateQueries({ queryKey: ['platform-dashboard'] });
        }}
      />

      <ActionModal
        isOpen={!!pendingStatusChange}
        onClose={() => {
          setPendingStatusChange(null);
          setStatusReason('');
        }}
        onConfirm={() => {
          if (!pendingStatusChange) return;
          statusMutation.mutate({
            id: pendingStatusChange.tenant.id,
            status: pendingStatusChange.nextStatus,
            reason: statusReason.trim() || undefined,
          });
          setPendingStatusChange(null);
          setStatusReason('');
        }}
        reason={statusReason}
        onReasonChange={setStatusReason}
        reasonPlaceholder={
          pendingStatusChange?.nextStatus === 'Suspended'
            ? 'e.g. Pending invoice / policy hold'
            : 'e.g. Payment received / trial converted'
        }
        variant={pendingStatusChange?.nextStatus === 'Suspended' ? 'warning' : 'success'}
        title={
          pendingStatusChange?.nextStatus === 'Suspended'
            ? `Suspend ${pendingStatusChange?.tenant.name}?`
            : `Activate ${pendingStatusChange?.tenant.name}?`
        }
        message={
          pendingStatusChange?.nextStatus === 'Suspended'
            ? 'Parents and tenant admins will immediately lose access to this storefront and workspace until reactivated.'
            : 'This will restore storefront and admin access for this organization.'
        }
        confirmText={pendingStatusChange?.nextStatus === 'Suspended' ? 'Suspend Organization' : 'Activate Organization'}
      />
    </div>
  );
}
