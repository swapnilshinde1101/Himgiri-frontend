import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { History, Search } from 'lucide-react';
import { platformOpsService } from '../../services/platformOpsService';
import { tenantService } from '../../services/tenantService';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Button from '../../components/shared/Button';

const ACTION_OPTIONS = [
  'TenantCreated',
  'PlanUpdated',
  'StatusChanged',
  'DomainVerificationChanged',
  'Impersonated',
  'ExitedImpersonation',
  'StaffUnlocked',
  'StaffPasswordReset',
  'PlatformOperatorCreated',
  'PlatformOperatorStatusChanged',
];

export default function PlatformAuditLogsPage() {
  const [organizationId, setOrganizationId] = useState('');
  const [action, setAction] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const { data: tenants = [] } = useQuery({
    queryKey: ['platform-tenants'],
    queryFn: () => tenantService.platform.getTenants(),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['platform-audit-logs', organizationId, action, search, page],
    queryFn: () =>
      platformOpsService.getGlobalAuditLogs({
        organizationId: organizationId || undefined,
        action: action || undefined,
        search,
        page,
        pageSize,
      }),
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.totalCount / pageSize)) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
          <History className="h-8 w-8 text-indigo-600" />
          Global Audit Log
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Immutable trail of plan changes, suspensions, domain verifications, impersonations, and support actions.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search actor, field, reason, school, or value..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={organizationId}
          onChange={(e) => {
            setOrganizationId(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700"
          aria-label="Filter by organization"
        >
          <option value="">All Organizations</option>
          {tenants.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700"
          aria-label="Filter by action"
        >
          <option value="">All Actions</option>
          {ACTION_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : isError || !data ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 space-y-3">
          <p className="font-bold">Unable to load global audit logs.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : data.items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
          No audit entries match your filters.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 uppercase tracking-wider font-black">
                  <th className="px-5 py-3">When (IST)</th>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Field</th>
                  <th className="px-4 py-3">Change</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-5 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.items.map((log) => (
                  <tr key={log.id} className="text-gray-700 align-top hover:bg-gray-50/40">
                    <td className="px-5 py-3 whitespace-nowrap font-mono text-[11px] text-gray-500">
                      {new Intl.DateTimeFormat('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(log.createdAt))}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Link
                        to={`/platform/tenants/${log.organizationId}`}
                        className="font-bold text-indigo-700 hover:underline"
                      >
                        {log.organizationName || log.organizationSlug || log.organizationId}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">{log.action}</td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap">{log.fieldName}</td>
                    <td className="px-4 py-3 max-w-xs break-words">
                      <span className="text-gray-400">{log.oldValue ?? '—'}</span>
                      <span className="mx-1.5 text-gray-300">→</span>
                      <span className="font-semibold text-gray-900">{log.newValue ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500">{log.actorEmail ?? 'System'}</td>
                    <td className="px-5 py-3 text-gray-500">{log.reason ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
            <span>
              Page {page} of {totalPages} ({data.totalCount} total)
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
