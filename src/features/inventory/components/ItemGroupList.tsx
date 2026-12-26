import React from 'react';
import { clsx } from 'clsx';
import { CalendarDays, History } from 'lucide-react';
import Badge from '../../../components/shared/Badge';
import Button from '../../../components/shared/Button';
import { EditButton, DeleteButton } from '../../../components/shared/ActionButtons';
import ItemHistoryPanel from './ItemHistoryPanel';
import type { Item } from '../../../types';

interface ItemGroupListProps {
  activeTab: 'catalog' | 'history';
  uniqueDates: string[];
  groupedItems: Record<string, Item[]>;
  selectedItems: Item[];
  onToggleSelect: (item: Item) => void;
  expandedItemId: string | null;
  onToggleExpand: (itemId: string) => void;
  canEditHistory: boolean;
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
}

export default function ItemGroupList({
  activeTab,
  uniqueDates,
  groupedItems,
  selectedItems,
  onToggleSelect,
  expandedItemId,
  onToggleExpand,
  canEditHistory,
  onEdit,
  onDelete,
}: ItemGroupListProps) {
  return (
    <div className="space-y-6">
      {uniqueDates.map((dateStr) => {
        const items = groupedItems[dateStr] || [];
        return (
          <div
            key={dateStr}
            className="bg-white rounded-3xl shadow-soft border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <div className="bg-gray-50/50 px-6 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-700">
                <CalendarDays className="h-4 w-4 text-himgiri-primary" />
                <span className="font-bold text-sm tracking-tight">
                  {activeTab === 'history' ? `Completed On: ${dateStr}` : dateStr}
                </span>
              </div>
              <span className="text-xs bg-white border border-gray-200 text-gray-500 px-2.5 py-0.5 rounded-full font-bold shadow-sm">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="divide-y divide-gray-50">
              {items.map((item) => (
                <React.Fragment key={item.id}>
                  <div
                    className={clsx(
                      'group flex flex-col md:flex-row md:items-center justify-between p-6 gap-6 transition-all duration-200',
                      activeTab === 'history'
                        ? 'bg-slate-50/60 hover:bg-slate-100/40 text-gray-500 border-l-4 border-slate-300'
                        : 'hover:bg-himgiri-primary/[0.01]'
                    )}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {activeTab === 'catalog' && (
                        <input
                          type="checkbox"
                          checked={selectedItems.some((i) => i.id === item.id)}
                          onChange={() => onToggleSelect(item)}
                          className="w-4 h-4 text-himgiri-primary border-gray-300 rounded focus:ring-himgiri-primary flex-shrink-0 cursor-pointer"
                        />
                      )}
                      <div className="h-12 w-12 rounded-xl bg-gray-50 flex-shrink-0 overflow-hidden border border-gray-200 flex items-center justify-center">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl.split(',')[0]}
                            alt={item.name}
                            className={clsx(
                              'h-full w-full object-cover',
                              activeTab === 'history' && 'grayscale opacity-80'
                            )}
                          />
                        ) : (
                          <span className="text-xs font-bold text-gray-400">
                            {item.name.substring(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <h4
                          className={clsx(
                            'font-bold leading-tight transition-colors',
                            activeTab === 'history'
                              ? 'text-gray-700'
                              : 'text-gray-900 group-hover:text-himgiri-primary'
                          )}
                        >
                          {item.name}
                        </h4>
                        <div className="text-[10px] text-gray-500 mt-1.5 flex gap-2 flex-wrap">
                          <span className="bg-gray-100 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                            {item.categoryName}
                          </span>
                          <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                            {item.gradeNames}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className={clsx(
                        'grid gap-6 text-left items-center',
                        activeTab === 'history' ? 'grid-cols-2 md:w-[32%]' : 'grid-cols-2 sm:grid-cols-3 md:w-[45%]'
                      )}
                    >
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest block mb-1">
                          Pricing
                        </span>
                        <div className="text-xs font-semibold text-gray-600 space-y-0.5">
                          <div>
                            Selling: <span className="font-bold text-gray-900">₹{item.price.toFixed(2)}</span>
                          </div>
                          <div>
                            MRP: <span className="font-bold text-gray-700">₹{item.mrp.toFixed(2)}</span>
                          </div>
                          {item.purchasePrice !== undefined && item.purchasePrice !== null && (
                            <div className="text-[10px] text-gray-400">Cost: ₹{item.purchasePrice.toFixed(2)}</div>
                          )}
                        </div>
                      </div>

                      {activeTab === 'catalog' && (
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest block mb-1">
                            Inventory
                          </span>
                          <div className="text-xs font-semibold text-gray-600 space-y-0.5">
                            <div>
                              Target: <span className="font-bold text-gray-900">{item.targetQty}</span>
                            </div>
                            <div>
                              In-Stock:{' '}
                              <span
                                className={`font-bold ${
                                  item.stockQty <= (item.resolvedThreshold ?? 10) ? 'text-red-600' : 'text-green-600'
                                }`}
                              >
                                {item.stockQty}
                              </span>
                            </div>
                            {item.targetQty - item.stockQty > 0 ? (
                              <div className="flex items-center gap-1">
                                <span>Pending:</span>
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                  {item.targetQty - item.stockQty}
                                </span>
                              </div>
                            ) : (
                              <div className="text-gray-400 font-medium">Inwarded</div>
                            )}
                          </div>
                          <div className="pt-1">
                            <Badge variant={item.storageStatus === 'InStock' ? 'success' : 'warning'}>
                              {item.storageStatus === 'InStock' ? 'Ready' : 'Pre-Order'}
                            </Badge>
                          </div>
                        </div>
                      )}

                      <div className={clsx(activeTab === 'catalog' && 'col-span-2 sm:col-span-1')}>
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest block mb-1.5">
                          Status
                        </span>
                        {activeTab === 'history' ? (
                          <Badge variant="success" className="bg-green-50 text-green-700 border-green-200 font-black">
                            Fully Inwarded
                          </Badge>
                        ) : (
                          <Badge variant={item.isActive ? 'success' : 'danger'}>
                            {item.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 border-t border-gray-50 pt-4 md:border-t-0 md:pt-0">
                      {activeTab === 'history' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className={clsx(
                            'rounded-xl text-xs font-bold transition-all mr-1.5',
                            expandedItemId === item.id
                              ? 'bg-slate-200/60 text-slate-800'
                              : 'text-gray-600 hover:bg-gray-100'
                          )}
                          onClick={() => onToggleExpand(item.id)}
                          icon={History}
                        >
                          Logs
                        </Button>
                      )}
                      {(activeTab === 'catalog' || canEditHistory) && <EditButton onClick={() => onEdit(item)} />}
                      {activeTab === 'catalog' && <DeleteButton onClick={() => onDelete(item)} />}
                    </div>
                  </div>

                  {activeTab === 'history' && expandedItemId === item.id && (
                    <div className="col-span-full bg-slate-50/50 p-6 border-t border-b border-slate-100/60 animate-in slide-in-from-top-2 duration-250">
                      <ItemHistoryPanel itemId={item.id} />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
