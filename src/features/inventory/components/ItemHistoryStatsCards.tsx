import { CheckCircle2, DollarSign, TrendingUp, Layers } from 'lucide-react';
import type { CompletedStats } from '../../../types';

interface ItemHistoryStatsCardsProps {
  stats: CompletedStats;
}

export default function ItemHistoryStatsCards({ stats }: ItemHistoryStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 flex-shrink-0">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">Completed Items</span>
          <span className="text-xl font-black text-gray-900 mt-1 block">{stats.totalCompletedCount}</span>
          <span className="text-[10px] text-gray-400 font-medium block mt-0.5">Fully resolved stock</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
          <DollarSign className="h-6 w-6" />
        </div>
        <div>
          <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">Total Purchase Cost</span>
          <span className="text-xl font-black text-gray-900 mt-1 block">
            ₹{stats.totalPurchaseValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="text-[10px] text-gray-400 font-medium block mt-0.5">Stock cost valuation</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 flex-shrink-0">
          <TrendingUp className="h-6 w-6" />
        </div>
        <div>
          <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">Total Retail Value</span>
          <span className="text-xl font-black text-gray-900 mt-1 block">
            ₹{stats.totalRetailValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="text-[10px] text-gray-400 font-medium block mt-0.5">Selling price valuation</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 flex-shrink-0">
          <Layers className="h-6 w-6" />
        </div>
        <div>
          <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">Top Category</span>
          <span className="text-xl font-black text-gray-900 mt-1 block truncate max-w-[150px]">
            {stats.mostCompletedCategory}
          </span>
          <span className="text-[10px] text-gray-400 font-medium block mt-0.5">Highest completion count</span>
        </div>
      </div>
    </div>
  );
}
