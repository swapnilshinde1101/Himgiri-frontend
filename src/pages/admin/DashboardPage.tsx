import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Package, AlertTriangle, ShieldAlert, ShoppingBag, IndianRupee, Clock } from 'lucide-react';
import { clsx } from 'clsx';
import { inventoryService } from '../../services/inventoryService';
import { tenantService } from '../../services/tenantService';
import { useAuthStore } from '../../store/authStore';
import { usePlatformBranding } from '../../hooks/usePlatformBranding';
import QuotaUsageBar from '../../components/shared/QuotaUsageBar';

export default function DashboardPage() {
  const { appName } = usePlatformBranding();
  const activeOrgName = useAuthStore((s) => s.user?.activeOrganizationName) || appName;
  const { data: statsResponse } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => inventoryService.getDashboardStats(),
  });
  const { data: usage } = useQuery({
    queryKey: ['tenant-usage'],
    queryFn: () => tenantService.getUsage(),
  });

  const stats = statsResponse?.data;

  const dashboardCards = [
    {
      label: "TOTAL CATALOG ITEMS",
      value: stats?.totalItems ?? 0,
      link: "/admin/inventory/items",
      icon: Package,
      color: "blue",
    },
    {
      label: "LOW STOCK ALERT",
      value: stats?.lowStockCount ?? 0,
      link: "/admin/inventory/stock",
      icon: AlertTriangle,
      color: "amber",
      alert: (stats?.lowStockCount ?? 0) > 0,
    },
    {
      label: "OUT OF STOCK",
      value: stats?.outOfStockCount ?? 0,
      link: "/admin/inventory/stock",
      icon: ShieldAlert,
      color: "red",
      danger: (stats?.outOfStockCount ?? 0) > 0,
    },
    {
      label: "TOTAL ORDERS",
      value: stats?.totalOrders ?? 0,
      link: "/admin/accounts/orders",
      icon: ShoppingBag,
      color: "blue",
    },
    {
      label: "REVENUE TODAY",
      value: stats?.revenueToday !== undefined ? `₹${stats.revenueToday.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : "₹0",
      link: "/admin/reports/accounts",
      icon: IndianRupee,
      color: "emerald",
    },
    {
      label: "PENDING ORDERS",
      value: stats?.pendingOrders ?? 0,
      link: "/admin/accounts/orders",
      icon: Clock,
      color: "amber",
      alert: (stats?.pendingOrders ?? 0) > 0,
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Dashboard Overview</h1>
        <p className="mt-1 text-himgiri-secondary-dark/60 font-medium">Welcome back to {activeOrgName}.</p>
      </div>

      {/* Trial Status Banner */}
      {usage?.isTrialExpired && usage.isInTrialGracePeriod && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold">
              Your free trial has expired — grace period active
              {usage.trialGraceEndsAt
                ? ` until ${new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' }).format(new Date(usage.trialGraceEndsAt))}`
                : ''}
            </p>
            <p className="text-xs text-amber-800 mt-0.5">
              Orders are temporarily still accepted during the grace window. Activate your plan before it ends to avoid pausing checkout.
            </p>
          </div>
        </div>
      )}
      {usage?.isTrialExpired && !usage.isInTrialGracePeriod && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <div>
            <p className="font-bold">Your free trial and grace period have expired</p>
            <p className="text-xs text-red-700 mt-0.5">
              New storefront orders and staff additions are paused. Contact your platform administrator to activate your plan.
            </p>
          </div>
        </div>
      )}
      {usage && !usage.isTrialExpired && usage.status === 'Trial' && usage.trialDaysRemaining != null && usage.trialDaysRemaining <= 7 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold">
              Trial ends in {usage.trialDaysRemaining} {usage.trialDaysRemaining === 1 ? 'day' : 'days'}
            </p>
            <p className="text-xs text-amber-800 mt-0.5">
              Activate your subscription before expiry to avoid interrupting storefront orders.
            </p>
          </div>
        </div>
      )}
      {usage?.isOrderHardBlocked && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <div>
            <p className="font-bold">Monthly order limit reached (checkout paused)</p>
            <p className="text-xs text-red-700 mt-0.5">
              Orders this month: {usage.ordersThisMonth} / {usage.effectiveOrderLimit ?? usage.maxOrdersPerMonth}. Contact your platform administrator to upgrade your plan.
            </p>
          </div>
        </div>
      )}
      {usage && !usage.isOrderHardBlocked && (usage.isInOrderGracePeriod || usage.isOrderQuotaExceeded) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold">
              {usage.isInOrderGracePeriod
                ? 'Monthly order quota exceeded — grace allowance active'
                : 'Monthly order quota exceeded (soft-warning mode)'}
            </p>
            <p className="text-xs text-amber-800 mt-0.5">
              Storefront checkout is still accepting orders ({usage.ordersThisMonth} / {usage.maxOrdersPerMonth}).
              {usage.isInOrderGracePeriod && usage.effectiveOrderLimit != null
                ? ` Hard-stop triggers at ${usage.effectiveOrderLimit} orders.`
                : ' Consider upgrading your plan tier soon.'}
            </p>
          </div>
        </div>
      )}

      {/* Plan & Quota Usage */}
      {usage && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-soft p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-gray-800">Plan & Monthly Usage</h2>
              <p className="text-xs text-gray-500">Orders reset at the start of each calendar month (IST).</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {usage.maxOrdersPerMonth != null && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {usage.quotaHardStopEnabled
                    ? `Hard Stop${usage.quotaGracePercent ? ` (+${usage.quotaGracePercent}% grace)` : ''}`
                    : 'Soft Warning'}
                </span>
              )}
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                {usage.planTier} • {usage.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <QuotaUsageBar
              label="Orders this month"
              current={usage.ordersThisMonth}
              max={usage.maxOrdersPerMonth}
            />
            <QuotaUsageBar
              label="Active staff seats"
              current={usage.activeStaffCount}
              max={usage.maxStaffUsers}
            />
          </div>
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboardCards.map((card, idx) => {
          const CardIcon = card.icon;

          let bgClass = "bg-white border-gray-100";
          let textClass = "text-gray-900";
          let labelColorClass = "text-gray-400";
          let iconBgClass = "bg-gray-50 text-gray-400";

          if (card.alert) {
            bgClass = "bg-amber-50/55 border-amber-100 hover:bg-amber-50";
            textClass = "text-amber-600";
            iconBgClass = "bg-amber-100 text-amber-700";
          } else if (card.danger) {
            bgClass = "bg-red-50/50 border-red-100 hover:bg-red-50";
            textClass = "text-red-600";
            iconBgClass = "bg-red-100 text-red-700";
          } else if (card.color === "blue") {
            iconBgClass = "bg-blue-50 text-blue-600";
          } else if (card.color === "emerald") {
            iconBgClass = "bg-emerald-50 text-emerald-600";
          }

          const cardContent = (
            <div className="flex items-center justify-between w-full h-full">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className={clsx("text-xs font-bold uppercase tracking-wider block", labelColorClass)}>
                    {card.label}
                  </span>
                </div>
                <span className={clsx("text-3xl font-black font-mono block", textClass)}>
                  {card.value}
                </span>
                {card.link && (
                  <span className={clsx(
                    "text-xs font-bold block group-hover:underline",
                    card.label === "TOTAL ORDERS" ? "text-blue-600" :
                    card.label === "REVENUE TODAY" ? "text-emerald-600" :
                    card.alert ? "text-amber-700" : 
                    card.danger ? "text-red-700" : "text-himgiri-primary"
                  )}>
                    {card.label === "TOTAL ORDERS" ? "View All Orders →" :
                     card.label === "REVENUE TODAY" ? "View Accounts Report →" :
                     card.alert ? "Review Action Items →" : 
                     card.danger ? "Fix Stock-Outs →" : "Manage Catalog →"}
                  </span>
                )}
              </div>
              <div className={clsx("h-14 w-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105", iconBgClass)}>
                <CardIcon className="h-6 w-6" />
              </div>
            </div>
          );

          if (!card.link) {
            return (
              <div 
                key={idx} 
                className={clsx("rounded-3xl p-6 border transition-all duration-300 flex items-center justify-between select-none", bgClass)}
              >
                {cardContent}
              </div>
            );
          }

          return (
            <Link
              key={idx}
              to={card.link}
              className={clsx("rounded-3xl p-6 border shadow-soft hover:shadow-lg transition-all duration-300 group flex items-center justify-between", bgClass)}
            >
              {cardContent}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
