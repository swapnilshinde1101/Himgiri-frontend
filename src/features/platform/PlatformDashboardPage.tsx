import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  ShoppingCart,
  IndianRupee,
  Users,
  Clock,
  TrendingUp,
  TrendingDown,
  LogIn,
  ArrowRight,
  Gauge,
} from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import { useAuthStore } from '../../store/authStore';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import QuotaUsageBar from '../../components/shared/QuotaUsageBar';
import Button from '../../components/shared/Button';

function formatDelta(current: number, previous: number): { label: string; positive: boolean } | null {
  if (previous === 0 && current === 0) return null;
  if (previous === 0) return { label: 'New this month', positive: true };
  const pct = Math.round(((current - previous) / previous) * 100);
  return { label: `${pct >= 0 ? '+' : ''}${pct}% vs last month`, positive: pct >= 0 };
}

export default function PlatformDashboardPage() {
  const navigate = useNavigate();
  const switchSession = useAuthStore((s) => s.switchSession);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['platform-dashboard'],
    queryFn: () => tenantService.platform.getDashboard(),
  });

  const handleOpenAdmin = async (tenantId: string, name: string) => {
    try {
      const updatedUser = await tenantService.platform.impersonate(tenantId);
      switchSession(updatedUser);
      toast.success(`Entered ${name}`);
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

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 space-y-3">
        <p className="font-bold">Unable to load platform dashboard.</p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const orderDelta = formatDelta(data.ordersThisMonth, data.ordersLastMonth);
  const gmvDelta = formatDelta(data.gmvThisMonth, data.gmvLastMonth);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Platform Overview</h1>
          <p className="text-sm text-gray-500 mt-1">
            Cross-tenant usage, monthly GMV (IST), expiring trials, and quota alerts.
          </p>
        </div>

        <Button onClick={() => navigate('/platform/tenants')} className="gap-2">
          <Building2 className="h-4 w-4" />
          Manage Organizations
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Organizations</span>
            <Building2 className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-black font-mono text-gray-900">{data.totalOrganizations}</p>
          <p className="text-xs text-gray-500 font-medium">
            {data.activeOrganizations} active • {data.trialOrganizations} trial • {data.suspendedOrganizations} suspended
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Orders This Month</span>
            <ShoppingCart className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-3xl font-black font-mono text-gray-900">{data.ordersThisMonth}</p>
          {orderDelta ? (
            <p className={clsx('text-xs font-bold flex items-center gap-1', orderDelta.positive ? 'text-emerald-600' : 'text-red-600')}>
              {orderDelta.positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {orderDelta.label}
            </p>
          ) : (
            <p className="text-xs text-gray-400">Last month: {data.ordersLastMonth}</p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Paid GMV This Month</span>
            <IndianRupee className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-black font-mono text-gray-900">
            ₹{data.gmvThisMonth.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          {gmvDelta ? (
            <p className={clsx('text-xs font-bold flex items-center gap-1', gmvDelta.positive ? 'text-emerald-600' : 'text-red-600')}>
              {gmvDelta.positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {gmvDelta.label}
            </p>
          ) : (
            <p className="text-xs text-gray-400">
              Last month: ₹{data.gmvLastMonth.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Active Staff Seats</span>
            <Users className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-3xl font-black font-mono text-gray-900">{data.totalActiveStaff}</p>
          <p className="text-xs text-gray-500 font-medium">
            {data.expiredTrialOrganizations > 0 ? (
              <span className="text-red-600 font-bold">{data.expiredTrialOrganizations} expired trial(s)</span>
            ) : (
              'No expired trials'
            )}
          </p>
        </div>
      </div>

      {/* Action Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-500" />
              Expired & Expiring Trials (≤14d)
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {data.expiringTrials.length}
            </span>
          </div>

          {data.expiringTrials.length === 0 ? (
            <p className="text-xs text-gray-400 italic py-4">No trials expired or expiring in the next 14 days.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {data.expiringTrials.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{t.name}</p>
                    <p className="text-xs font-mono text-gray-400">/s/{t.slug} • {t.planTier}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={clsx(
                        'text-xs font-bold px-2.5 py-1 rounded-full border',
                        t.isExpired
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : t.daysRemaining <= 7
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                      )}
                    >
                      {t.isExpired ? 'Expired' : `${t.daysRemaining}d left`}
                    </span>
                    <Link
                      to={`/platform/tenants/${t.id}`}
                      className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-0.5"
                    >
                      Manage <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <Gauge className="h-4 w-4 text-red-500" />
              Tenants Nearing Quotas (≥80%)
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {data.nearQuotaTenants.length}
            </span>
          </div>

          {data.nearQuotaTenants.length === 0 ? (
            <p className="text-xs text-gray-400 italic py-4">All tenants have healthy quota headroom.</p>
          ) : (
            <div className="space-y-4">
              {data.nearQuotaTenants.map((q) => (
                <div key={q.id} className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{q.name}</p>
                      <p className="text-xs text-gray-500">{q.planTier}</p>
                    </div>
                    <Link
                      to={`/platform/tenants/${q.id}`}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      Upgrade Limits →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.maxOrdersPerMonth != null && (
                      <QuotaUsageBar
                        label="Orders / month"
                        current={q.ordersThisMonth}
                        max={q.maxOrdersPerMonth}
                      />
                    )}
                    {q.maxStaffUsers != null && (
                      <QuotaUsageBar
                        label="Staff seats"
                        current={q.activeStaffCount}
                        max={q.maxStaffUsers}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Tenants & Recent Onboarding */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-900">
              Top Organizations This Month
            </h2>
            <Link to="/platform/tenants" className="text-xs font-bold text-indigo-600 hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 uppercase tracking-wider font-black">
                  <th className="px-6 py-3">Organization</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">GMV</th>
                  <th className="px-4 py-3 text-right">Staff</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.topTenantsThisMonth.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-3">
                      <Link to={`/platform/tenants/${t.id}`} className="font-bold text-gray-900 hover:text-indigo-600">
                        {t.name}
                      </Link>
                      <span className="block text-[10px] font-mono text-gray-400">/s/{t.slug}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-600">
                      {t.planTier}
                      {t.status !== 'Active' && (
                        <span
                          className={clsx(
                            'ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full border',
                            t.status === 'Suspended'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          )}
                        >
                          {t.status}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-gray-900">{t.ordersThisMonth}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700">
                      ₹{t.gmvThisMonth.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-gray-600">{t.activeStaffCount}</td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenAdmin(t.id, t.name)}
                        className="inline-flex items-center gap-1 text-indigo-600 font-bold hover:underline"
                      >
                        <LogIn className="h-3.5 w-3.5" /> Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-indigo-500" />
            Recent Onboarding
          </h2>
          {data.recentOrganizations.length === 0 ? (
            <p className="text-xs text-gray-400 italic">No organizations onboarded yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {data.recentOrganizations.map((org) => (
                <div key={org.id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/platform/tenants/${org.id}`} className="text-sm font-bold text-gray-900 hover:text-indigo-600 truncate block">
                      {org.name}
                    </Link>
                    <span className="text-[10px] font-mono text-gray-400">
                      /s/{org.slug} • {org.planTier}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 shrink-0">
                    {new Date(org.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
