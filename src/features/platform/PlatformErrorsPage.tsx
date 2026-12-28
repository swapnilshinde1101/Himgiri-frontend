import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertOctagon, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { platformOpsService } from '../../services/platformOpsService';
import { tenantService } from '../../services/tenantService';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Button from '../../components/shared/Button';

export default function PlatformErrorsPage() {
  const [organizationId, setOrganizationId] = useState('');
  const [statusCode, setStatusCode] = useState<string>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const pageSize = 25;

  const { data: tenants = [] } = useQuery({
    queryKey: ['platform-tenants'],
    queryFn: () => tenantService.platform.getTenants(),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['platform-errors', organizationId, statusCode, search, page],
    queryFn: () =>
      platformOpsService.getErrorLogs({
        organizationId: organizationId || undefined,
        statusCode: statusCode ? Number(statusCode) : undefined,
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
          <AlertOctagon className="h-8 w-8 text-red-600" />
          API Error Logs
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Cross-tenant 4xx/5xx error stream with masked payloads and stack traces.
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
            placeholder="Search URL, exception message, or user email..."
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
          value={statusCode}
          onChange={(e) => {
            setStatusCode(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700"
          aria-label="Filter by status code"
        >
          <option value="">All Status Codes</option>
          <option value="5">5xx Server Errors</option>
          <option value="4">4xx Client Errors</option>
          <option value="401">401 Unauthorized</option>
          <option value="403">403 Forbidden</option>
          <option value="404">404 Not Found</option>
          <option value="500">500 Internal Error</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : isError || !data ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 space-y-3">
          <p className="font-bold">Unable to load API error logs.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : data.items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
          No error logs match your filters.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100">
            {data.items.map((log) => {
              const isOpen = expandedId === log.id;
              return (
                <div key={log.id} className="p-4 hover:bg-gray-50/50">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : log.id)}
                    className="w-full text-left flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-full border ${
                          log.responseCode >= 500
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {log.responseCode}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-mono">
                        {log.requestType}
                      </span>
                      <span className="text-xs font-mono text-gray-900 truncate max-w-md">{log.url}</span>
                      {log.organizationName && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {log.organizationName}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-[11px] text-gray-500 font-mono">
                      <span>
                        {new Intl.DateTimeFormat('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(log.createdAt))}
                      </span>
                      {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-gray-100 space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-gray-600">
                        <div>
                          <strong>User:</strong> {log.userEmail || 'Anonymous'}
                        </div>
                        <div>
                          <strong>IP:</strong> {log.ipAddress || '—'}
                        </div>
                        <div>
                          <strong>Query:</strong> <span className="font-mono">{log.queryParams || '—'}</span>
                        </div>
                      </div>
                      {log.exceptionMessage && (
                        <div>
                          <p className="font-bold text-red-700 mb-1">Exception</p>
                          <pre className="bg-red-50 border border-red-100 rounded-xl p-3 text-[11px] overflow-x-auto whitespace-pre-wrap">
                            {log.exceptionMessage}
                          </pre>
                        </div>
                      )}
                      {log.payload && (
                        <div>
                          <p className="font-bold text-gray-700 mb-1">Request Payload (masked)</p>
                          <pre className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-[11px] overflow-x-auto whitespace-pre-wrap">
                            {log.payload}
                          </pre>
                        </div>
                      )}
                      {log.response && (
                        <div>
                          <p className="font-bold text-gray-700 mb-1">Response (masked)</p>
                          <pre className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-[11px] overflow-x-auto whitespace-pre-wrap">
                            {log.response}
                          </pre>
                        </div>
                      )}
                      {log.stackTrace && (
                        <div>
                          <p className="font-bold text-gray-700 mb-1">Stack Trace</p>
                          <pre className="bg-gray-900 text-gray-100 rounded-xl p-3 text-[11px] overflow-x-auto whitespace-pre-wrap max-h-64">
                            {log.stackTrace}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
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
