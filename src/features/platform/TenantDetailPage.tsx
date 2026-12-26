import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import { useAuthStore } from '../../store/authStore';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const switchSession = useAuthStore((s) => s.switchSession);

  const { data: tenant, isLoading } = useQuery({
    queryKey: ['platform-tenant', id],
    queryFn: () => tenantService.platform.getTenant(id!),
    enabled: !!id,
  });

  const [name, setName] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [planTier, setPlanTier] = useState('Standard');
  const [trialEndsAt, setTrialEndsAt] = useState('');
  const [maxOrdersPerMonth, setMaxOrdersPerMonth] = useState('');
  const [maxStaffUsers, setMaxStaffUsers] = useState('');

  useEffect(() => {
    if (!tenant) return;
    setName(tenant.name || '');
    setCustomDomain(tenant.customDomain || '');
    setPlanTier(tenant.planTier || 'Standard');
    setTrialEndsAt(tenant.trialEndsAt ? tenant.trialEndsAt.slice(0, 10) : '');
    setMaxOrdersPerMonth(tenant.maxOrdersPerMonth != null ? String(tenant.maxOrdersPerMonth) : '');
    setMaxStaffUsers(tenant.maxStaffUsers != null ? String(tenant.maxStaffUsers) : '');
  }, [tenant]);

  const updateMutation = useMutation({
    mutationFn: () =>
      tenantService.platform.updateTenant(id!, {
        name: name.trim(),
        customDomain: customDomain.trim() || null,
        planTier: planTier.trim() || 'Standard',
        trialEndsAt: trialEndsAt ? new Date(`${trialEndsAt}T00:00:00Z`).toISOString() : null,
        maxOrdersPerMonth: maxOrdersPerMonth ? Number(maxOrdersPerMonth) : null,
        maxStaffUsers: maxStaffUsers ? Number(maxStaffUsers) : null,
      }),
    onSuccess: () => {
      toast.success('Organization details updated');
      qc.invalidateQueries({ queryKey: ['platform-tenant', id] });
      qc.invalidateQueries({ queryKey: ['platform-tenants'] });
    },
  });

  const verifyDomainMutation = useMutation({
    mutationFn: (isVerified: boolean) => tenantService.platform.verifyDomain(id!, isVerified),
    onSuccess: () => {
      toast.success('Domain verification updated');
      qc.invalidateQueries({ queryKey: ['platform-tenant', id] });
      qc.invalidateQueries({ queryKey: ['platform-tenants'] });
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
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <button
            onClick={() => navigate('/platform/tenants')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Organizations
          </button>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">{tenant.name}</h1>
          <p className="text-xs font-mono text-gray-500">/s/{tenant.slug} • Status: {tenant.status}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMutation.mutate();
        }}
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5"
      >
        <h2 className="text-lg font-black text-gray-900">Plan, Domain & Quotas</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Organization Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Plan Tier</label>
            <select
              value={planTier}
              onChange={(e) => setPlanTier(e.target.value)}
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
            value={customDomain}
            onChange={(e) => setCustomDomain(e.target.value)}
            placeholder="store.school.edu"
          />
          <Input
            label="Trial Ends At (optional)"
            type="date"
            value={trialEndsAt}
            onChange={(e) => setTrialEndsAt(e.target.value)}
          />

          <Input
            label="Max Orders / Month (blank = unlimited)"
            type="number"
            min={1}
            value={maxOrdersPerMonth}
            onChange={(e) => setMaxOrdersPerMonth(e.target.value)}
          />
          <Input
            label="Max Staff Users (blank = unlimited)"
            type="number"
            min={1}
            value={maxStaffUsers}
            onChange={(e) => setMaxStaffUsers(e.target.value)}
          />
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
    </div>
  );
}
