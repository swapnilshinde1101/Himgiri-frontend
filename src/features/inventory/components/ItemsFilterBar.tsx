import React from 'react';
import { Search } from 'lucide-react';
import Button from '../../../components/shared/Button';
import type { BaseRequest, CategoryDto, GradeDto } from '../../../types';

interface ItemsFilterBarProps {
  activeTab: 'catalog' | 'history';
  params: BaseRequest;
  searchVal: string;
  onSearchChange: (value: string) => void;
  onFilterChange: <K extends keyof BaseRequest>(key: K, value: BaseRequest[K] | '') => void;
  onResetFilters: () => void;
  allCurrentSelected: boolean;
  onSelectAllToggle: () => void;
  categories?: CategoryDto[];
  grades?: GradeDto[];
}

export default function ItemsFilterBar({
  activeTab,
  params,
  searchVal,
  onSearchChange,
  onFilterChange,
  onResetFilters,
  allCurrentSelected,
  onSelectAllToggle,
  categories,
  grades,
}: ItemsFilterBarProps) {
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-soft border border-gray-100 space-y-4">
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 focus:text-himgiri-primary" />
          <input
            type="text"
            placeholder="Search items by name, category, or grade..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-himgiri-primary/10 focus:bg-white focus:border-himgiri-primary transition-all"
            value={searchVal}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {activeTab === 'catalog' && (
            <div className="flex items-center gap-3 bg-gray-50/50 rounded-2xl px-4 py-3 text-xs font-bold text-gray-600 border border-gray-100">
              <input
                type="checkbox"
                checked={allCurrentSelected}
                onChange={onSelectAllToggle}
                className="w-4 h-4 text-himgiri-primary border-gray-300 rounded focus:ring-himgiri-primary cursor-pointer"
              />
              <span className="select-none text-[11px]">Select All on Page</span>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="rounded-2xl border-gray-200 text-xs font-bold px-4 py-3 h-auto"
          >
            Reset Filters
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-4 border-t border-gray-50">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider">Category</label>
          <select
            value={params.categoryId || ''}
            onChange={(e) => onFilterChange('categoryId', e.target.value)}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-himgiri-primary/20 focus:bg-white focus:border-himgiri-primary transition-all"
          >
            <option value="">All Categories</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider">Grade</label>
          <select
            value={params.gradeId || ''}
            onChange={(e) => onFilterChange('gradeId', e.target.value)}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-himgiri-primary/20 focus:bg-white focus:border-himgiri-primary transition-all"
          >
            <option value="">All Grades</option>
            {grades?.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider">Status</label>
          <select
            value={params.isActive === undefined ? '' : params.isActive ? 'true' : 'false'}
            onChange={(e) => {
              const val = e.target.value;
              onFilterChange('isActive', val === '' ? undefined : val === 'true');
            }}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-himgiri-primary/20 focus:bg-white focus:border-himgiri-primary transition-all"
          >
            <option value="">All Statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider">Start Date</label>
          <input
            type="date"
            value={params.startDate || ''}
            onChange={(e) => onFilterChange('startDate', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-himgiri-primary/20 focus:bg-white focus:border-himgiri-primary transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider">End Date</label>
          <input
            type="date"
            disabled={!params.startDate}
            value={params.endDate || ''}
            onChange={(e) => onFilterChange('endDate', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-himgiri-primary/20 focus:bg-white focus:border-himgiri-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </div>
  );
}
