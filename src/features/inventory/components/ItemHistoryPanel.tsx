import { useQuery } from '@tanstack/react-query';
import { History, TrendingUp, TrendingDown } from 'lucide-react';
import { inventoryService } from '../../../services/inventoryService';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import EmptyState from '../../../components/shared/EmptyState';

interface ItemHistoryPanelProps {
  itemId: string;
}

export default function ItemHistoryPanel({ itemId }: ItemHistoryPanelProps) {
  const { data: logsData, isLoading } = useQuery({
    queryKey: ['stock-logs', itemId],
    queryFn: () => inventoryService.getStockLogs(itemId),
  });

  if (isLoading) {
    return <LoadingSpinner size="sm" className="py-8" />;
  }

  const logs = logsData?.data || [];

  return (
    <div className="space-y-3">
      <h4 className="text-xs font-black uppercase tracking-wider text-himgiri-secondary-dark/60 flex items-center gap-2">
        <History className="h-4 w-4 text-himgiri-primary" />
        Stock Transaction Audit Trail ({logs.length} adjustments)
      </h4>

      {logs.length === 0 ? (
        <EmptyState
          title="No audit logs available"
          description="No stock adjustments have been recorded for this item yet."
          icon={History}
          className="border-gray-100 py-6"
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest">Timestamp</th>
                <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-center">Previous Qty</th>
                <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-center">New Qty</th>
                <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-center">Change</th>
                <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest">Adjusted By</th>
                <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest">Reason / Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((log) => {
                const diff = log.newQty - log.oldQty;
                return (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 text-gray-600 font-mono">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-500 font-mono font-medium">{log.oldQty}</td>
                    <td className="px-4 py-3 text-center text-gray-700 font-mono font-bold">{log.newQty}</td>
                    <td className="px-4 py-3 text-center">
                      {diff === 0 ? (
                        <span className="text-gray-400 font-mono font-bold">No change</span>
                      ) : diff > 0 ? (
                        <span className="text-green-600 font-mono font-black flex items-center justify-center gap-1">
                          <TrendingUp className="h-3.5 w-3.5" />
                          +{diff}
                        </span>
                      ) : (
                        <span className="text-red-600 font-mono font-black flex items-center justify-center gap-1">
                          <TrendingDown className="h-3.5 w-3.5" />
                          {diff}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-semibold">{log.changedBy}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          log.reason === 'Manual Update'
                            ? 'bg-slate-100 text-slate-700'
                            : log.reason.includes('Placed')
                              ? 'bg-blue-50 text-blue-700 border border-blue-100'
                              : log.reason.includes('Cancelled')
                                ? 'bg-red-50 text-red-700 border border-red-100'
                                : log.reason.includes('Received')
                                  ? 'bg-green-50 text-green-700 border border-green-100'
                                  : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {log.reason}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
