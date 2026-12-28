import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Save,
  LogIn,
  ExternalLink,
  ShieldCheck,
  Users,
  ShoppingCart,
  CreditCard,
  PlayCircle,
  PauseCircle,
  History,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import { platformOpsService } from '../../services/platformOpsService';
import { useAuthStore } from '../../store/authStore';
import type { OrganizationStatus } from '../../types';
import {
  updateTenantSchema,
  type UpdateTenantFormValues,
} from '../../utils/tenantSchemas';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import QuotaUsageBar from '../../components/shared/QuotaUsageBar';
import ActionModal from '../../components/shared/ActionModal';
import TenantHealthStrip from './components/TenantHealthStrip';
import TenantStaffPanel from './components/TenantStaffPanel';

function formatIsoToIstDateInput(iso: string): string {
  // Formats a UTC ISO instant as YYYY-MM-DD in Asia/Kolkata so reopening the page
  // never shifts the selected trial expiry calendar day backwards.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const switchSession = useAuthStore((s) => s.switchSession);
  const [pendingStatus, setPendingStatus] = useState<OrganizationStatus | null>(null);
  const [statusReason, setStatusReason] = useState('');

  const { data: tenant, isLoading } = useQuery({
    queryKey: ['platform-tenant', id],
    queryFn: () => tenantService.platform.getTenant(id!),
    enabled: !!id,
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['platform-tenant-audit-logs', id],
    queryFn: () => tenantService.platform.getAuditLogs(id!),
    enabled: !!id,
  });

  const { data: health } = useQuery({
    queryKey: ['platform-tenant-health', id],
    queryFn: () => platformOpsService.getTenantHealth(id!),
    enabled: !!id,
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['platform-tenant-staff', id],
    queryFn: () => platformOpsService.getTenantStaff(id!),
    enabled: !!id,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateTenantFormValues>({
    resolver: zodResolver(updateTenantSchema),
    defaultValues: {
      name: '',
      customDomain: '',
      planTier: 'Standard',
      trialEndsAt: '',
      maxOrdersPerMonth: '',
      maxStaffUsers: '',
      quotaHardStopEnabled: false,
      quotaGracePercent: '0',
      trialGraceDays: '3',
      reason: '',
    },
  });

  useEffect(() => {
    if (!tenant) return;
    reset({
      name: tenant.name || '',
      customDomain: tenant.customDomain || '',
      planTier: tenant.planTier || 'Standard',
      trialEndsAt: tenant.trialEndsAt ? formatIsoToIstDateInput(tenant.trialEndsAt) : '',
      maxOrdersPerMonth: tenant.maxOrdersPerMonth != null ? String(tenant.maxOrdersPerMonth) : '',
      maxStaffUsers: tenant.maxStaffUsers != null ? String(tenant.maxStaffUsers) : '',
      quotaHardStopEnabled: !!tenant.quotaHardStopEnabled,
      quotaGracePercent: String(tenant.quotaGracePercent ?? 0),
      trialGraceDays: String(tenant.trialGraceDays ?? 3),
      reason: '',
    });
  }, [tenant, reset]);

  const updateMutation = useMutation({
    mutationFn: (values: UpdateTenantFormValues) =>
      tenantService.platform.updateTenant(id!, {
        name: values.name.trim(),
        customDomain: values.customDomain.trim() || null,
        planTier: values.planTier.trim() || 'Standard',
        trialEndsAt: values.trialEndsAt
          ? new Date(`${values.trialEndsAt}T23:59:59+05:30`).toISOString()
          : null,
        maxOrdersPerMonth: values.maxOrdersPerMonth.trim() ? Number(values.maxOrdersPerMonth) : null,
        maxStaffUsers: values.maxStaffUsers.trim() ? Number(values.maxStaffUsers) : null,
        quotaHardStopEnabled: values.quotaHardStopEnabled,
        quotaGracePercent: Number(values.quotaGracePercent),
        trialGraceDays: Number(values.trialGraceDays),
        reason: values.reason.trim() || null,
      }),
    onSuccess: () => {
      toast.success('Organization details updated');
      qc.invalidateQueries({ queryKey: ['platform-tenant', id] });
      qc.invalidateQueries({ queryKey: ['platform-tenant-audit-logs', id] });
      qc.invalidateQueries({ queryKey: ['platform-tenants'] });
      qc.invalidateQueries({ queryKey: ['platform-dashboard'] });
    },
  });

  const verifyDomainMutation = useMutation({
    mutationFn: (isVerified: boolean) => tenantService.platform.verifyDomain(id!, isVerified),
    onSuccess: () => {
      toast.success('Domain verification updated');
      qc.invalidateQueries({ queryKey: ['platform-tenant', id] });
      qc.invalidateQueries({ queryKey: ['platform-tenants'] });
      qc.invalidateQueries({ queryKey: ['platform-dashboard'] });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ status, reason }: { status: OrganizationStatus; reason?: string }) =>
      tenantService.platform.updateStatus(id!, status, true, reason),
    onSuccess: (_res, { status }) => {
      toast.success(`Organization status updated to ${status}`);
      qc.invalidateQueries({ queryKey: ['platform-tenant', id] });
      qc.invalidateQueries({ queryKey: ['platform-tenant-audit-logs', id] });
      qc.invalidateQueries({ queryKey: ['platform-tenants'] });
      qc.invalidateQueries({ queryKey: ['platform-dashboard'] });
    },
  });

  const handleOpenAdmin = async () => {
    if (!tenant) return;
    try {
      const updatedUser = await tenantService.platform.impersonate(tenant.id);
      switchSession(updatedUser);
      toast.success(`Entered ${tenant.name}`);
      navigate('/admin/dashboard');
    } catch {
      // Handled by api.ts interceptor
    }
  };

  if (isLoading || !tenant) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <button
            onClick={() => navigate('/platform/tenants')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Organizations
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">{tenant.name}</h1>
            {tenant.isInTrialGracePeriod ? (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-amber-50 text-amber-800 border-amber-200">
                Trial Grace Period
              </span>
            ) : tenant.isTrialExpired ? (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-red-50 text-red-700 border-red-200">
                Trial Expired
              </span>
            ) : null}
            {tenant.isInOrderGracePeriod && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-amber-50 text-amber-800 border-amber-200">
                Order Grace
              </span>
            )}
            {tenant.isOrderQuotaExceeded && !tenant.isInOrderGracePeriod && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-red-50 text-red-700 border-red-200">
                {tenant.quotaHardStopEnabled ? 'Quota Hard-Blocked' : 'Quota Exceeded (Soft)'}
              </span>
            )}
          </div>
          <p className="text-xs font-mono text-gray-500">/s/{tenant.slug} • Status: {tenant.status}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(tenant.status === 'Trial' || tenant.status === 'Suspended') && (
            <Button
              variant="outline"
              onClick={() => setPendingStatus('Active')}
              className="gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <PlayCircle className="h-4 w-4" />
              {tenant.status === 'Trial' ? 'Activate Plan' : 'Activate'}
            </Button>
          )}
          {tenant.status !== 'Suspended' && (
            <Button
              variant="outline"
              onClick={() => setPendingStatus('Suspended')}
              className="gap-1.5 border-red-200 text-red-700 hover:bg-red-50"
            >
              <PauseCircle className="h-4 w-4" />
              Suspend
            </Button>
          )}
          <Button onClick={handleOpenAdmin} className="gap-2">
            <LogIn className="h-4 w-4" />
            Open Admin
          </Button>
          <a
            href={`/s/${tenant.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 px-4 py-2.5 rounded-xl transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Storefront
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
          <Users className="h-5 w-5 text-indigo-600" />
          <div>
            <p className="text-xs text-gray-500 font-medium">Staff Accounts</p>
            <p className="text-xl font-black text-gray-900">{tenant.staffCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
          <ShoppingCart className="h-5 w-5 text-emerald-600" />
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Orders</p>
            <p className="text-xl font-black text-gray-900">{tenant.orderCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
          <CreditCard className="h-5 w-5 text-amber-600" />
          <div>
            <p className="text-xs text-gray-500 font-medium">Payment Mode</p>
            <p className="text-sm font-black text-gray-900">{tenant.paymentMode}</p>
          </div>
        </div>
      </div>

      {health && <TenantHealthStrip health={health} />}

      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-800">Live Plan Usage</h2>
          <span className="text-xs text-gray-500">Orders reset monthly (IST)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <QuotaUsageBar
            label="Orders this month"
            current={tenant.ordersThisMonth ?? 0}
            max={tenant.maxOrdersPerMonth}
          />
          <QuotaUsageBar
            label="Active staff seats"
            current={tenant.staffCount}
            max={tenant.maxStaffUsers}
          />
        </div>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit((values) => updateMutation.mutate(values))}
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5"
      >
        <h2 className="text-lg font-black text-gray-900">Plan, Domain & Quotas</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Organization Name"
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Plan Tier</label>
            <select
              {...register('planTier')}
              className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Trial">Trial</option>
              <option value="Standard">Standard</option>
              <option value="Pro">Pro</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          <Input
            label="Custom Domain (optional)"
            placeholder="store.school.edu"
            error={errors.customDomain?.message}
            {...register('customDomain')}
          />
          <Input
            label="Trial Ends At (optional)"
            type="date"
            error={errors.trialEndsAt?.message}
            {...register('trialEndsAt')}
          />

          <Input
            label="Max Orders / Month (blank = unlimited)"
            type="number"
            min={1}
            error={errors.maxOrdersPerMonth?.message}
            {...register('maxOrdersPerMonth')}
          />
          <Input
            label="Max Staff Users (blank = unlimited)"
            type="number"
            min={1}
            error={errors.maxStaffUsers?.message}
            {...register('maxStaffUsers')}
          />
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-4">
          <label className="flex items-start gap-2.5 text-sm font-semibold text-gray-800 cursor-pointer">
            <input type="checkbox" {...register('quotaHardStopEnabled')} className="h-4 w-4 mt-0.5 rounded" />
            <span>
              Enable Hard-Stop on Monthly Order Quota
              <span className="block text-xs font-normal text-gray-500 mt-0.5">
                When disabled (default), hitting the monthly order cap only warns tenant admins so peak school rushes are never blocked.
              </span>
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Quota Grace % (0–100)"
              type="number"
              min={0}
              max={100}
              error={errors.quotaGracePercent?.message}
              {...register('quotaGracePercent')}
            />
            <Input
              label="Trial Grace Days (0–30)"
              type="number"
              min={0}
              max={30}
              error={errors.trialGraceDays?.message}
              {...register('trialGraceDays')}
            />
            <Input
              label="Change Reason (optional)"
              placeholder="e.g. Annual school rush expansion"
              error={errors.reason?.message}
              {...register('reason')}
            />
          </div>
        </div>

        {tenant.customDomain && (
          <div className="flex items-center justify-between bg-indigo-50/70 border border-indigo-100 rounded-xl px-4 py-3 text-xs">
            <div className="flex items-center gap-2 font-medium text-gray-700">
              <ShieldCheck className={`h-4 w-4 ${tenant.isCustomDomainVerified ? 'text-emerald-600' : 'text-gray-400'}`} />
              <span>
                Domain <strong className="font-mono">{tenant.customDomain}</strong> is{' '}
                {tenant.isCustomDomainVerified ? 'verified' : 'not yet verified'}.
              </span>
            </div>
            <button
              type="button"
              onClick={() => verifyDomainMutation.mutate(!tenant.isCustomDomainVerified)}
              className="font-bold text-indigo-700 hover:underline"
            >
              {tenant.isCustomDomainVerified ? 'Revoke Verification' : 'Mark Verified'}
            </button>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-gray-100">
          <Button type="submit" isLoading={updateMutation.isPending} className="gap-2">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </form>

      <TenantStaffPanel tenantId={tenant.id} staff={staff} />

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-black text-gray-900">Subscription & Quota Audit Log</h2>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-sm text-gray-500">No subscription or quota changes recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider">
                  <th className="py-2 pr-3 font-bold">When (IST)</th>
                  <th className="py-2 pr-3 font-bold">Action</th>
                  <th className="py-2 pr-3 font-bold">Field</th>
                  <th className="py-2 pr-3 font-bold">Change</th>
                  <th className="py-2 pr-3 font-bold">Actor</th>
                  <th className="py-2 font-bold">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="text-gray-700 align-top">
                    <td className="py-2.5 pr-3 whitespace-nowrap font-mono text-[11px] text-gray-500">
                      {new Intl.DateTimeFormat('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(log.createdAt))}
                    </td>
                    <td className="py-2.5 pr-3 font-bold whitespace-nowrap">{log.action}</td>
                    <td className="py-2.5 pr-3 font-mono whitespace-nowrap">{log.fieldName}</td>
                    <td className="py-2.5 pr-3 max-w-xs break-words">
                      <span className="text-gray-400">{log.oldValue ?? '—'}</span>
                      <span className="mx-1.5 text-gray-300">→</span>
                      <span className="font-semibold text-gray-900">{log.newValue ?? '—'}</span>
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-gray-500">{log.actorEmail ?? 'System'}</td>
                    <td className="py-2.5 text-gray-500">{log.reason ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ActionModal
        isOpen={!!pendingStatus}
        onClose={() => {
          setPendingStatus(null);
          setStatusReason('');
        }}
        onConfirm={() => {
          if (!pendingStatus) return;
          statusMutation.mutate({
            status: pendingStatus,
            reason: statusReason.trim() || undefined,
          });
          setPendingStatus(null);
          setStatusReason('');
        }}
        reason={statusReason}
        onReasonChange={setStatusReason}
        reasonPlaceholder={
          pendingStatus === 'Suspended'
            ? 'e.g. Pending invoice / policy hold'
            : 'e.g. Payment received / trial converted'
        }
        variant={pendingStatus === 'Suspended' ? 'warning' : 'success'}
        title={
          pendingStatus === 'Suspended'
            ? `Suspend ${tenant.name}?`
            : `Activate ${tenant.name}?`
        }
        message={
          pendingStatus === 'Suspended'
            ? 'Parents and tenant admins will immediately lose access to this storefront and workspace until reactivated.'
            : 'This sets the organization status to Active and restores full storefront/admin access.'
        }
        confirmText={pendingStatus === 'Suspended' ? 'Suspend Organization' : 'Activate Plan'}
      />
    </div>
  );
}
