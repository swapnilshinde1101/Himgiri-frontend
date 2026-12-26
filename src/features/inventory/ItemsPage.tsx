import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { inventoryService } from '../../services/inventoryService';
import Button from '../../components/shared/Button';
import { AddButton } from '../../components/shared/ActionButtons';
import ActionModal from '../../components/shared/ActionModal';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import EmptyState from '../../components/shared/EmptyState';
import ItemModal from './components/ItemModal';
import BulkInwardModal from './components/BulkInwardModal';
import ItemHistoryStatsCards from './components/ItemHistoryStatsCards';
import ItemBulkActionBar from './components/ItemBulkActionBar';
import ItemsFilterBar from './components/ItemsFilterBar';
import ItemGroupList from './components/ItemGroupList';
import { useAuthStore } from '../../store/authStore';
import { useGradesDropdown, useCategoriesDropdown } from '../../hooks/useMasterData';
import { useDebounce } from '../../hooks/useDebounce';
import type { Item, BaseRequest } from '../../types';

export default function ItemsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [params, setParams] = useState<BaseRequest>({
    pageNumber: 1,
    pageSize: 10,
    searchTerm: '',
    sortColumn: 'CreatedAt',
    sortDirection: 'DESC',
    isCompleted: false,
  });

  const [searchVal, setSearchVal] = useState('');
  const debouncedSearchVal = useDebounce(searchVal, 400);

  React.useEffect(() => {
    setParams((p) => ({ ...p, searchTerm: debouncedSearchVal, pageNumber: 1 }));
  }, [debouncedSearchVal]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | undefined>(undefined);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null);

  const [selectedItems, setSelectedItems] = useState<Item[]>([]);
  const [isBulkInwardOpen, setIsBulkInwardOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'history'>('catalog');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  const { data: completedItemsData } = useQuery({
    queryKey: ['items', 'completed-count'],
    queryFn: () => inventoryService.getItems({ pageNumber: 1, pageSize: 1, isCompleted: true }),
  });
  const completedCount = completedItemsData?.meta?.totalRecords || 0;

  const { data: statsData } = useQuery({
    queryKey: ['items', 'completed-stats'],
    queryFn: () => inventoryService.getCompletedStats().then((res) => res.data),
    enabled: activeTab === 'history',
  });

  const { data: grades } = useGradesDropdown();
  const { data: categories } = useCategoriesDropdown();

  const { data, isLoading } = useQuery({
    queryKey: ['items', params],
    queryFn: () => inventoryService.getItems(params),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => inventoryService.deleteItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success('Item deleted successfully');
      setIsDeleteModalOpen(false);
      if (itemToDelete) {
        setSelectedItems((prev) => prev.filter((i) => i.id !== itemToDelete.id));
      }
    },
  });

  const bulkToggleMutation = useMutation({
    mutationFn: ({ itemIds, isActive }: { itemIds: string[]; isActive: boolean }) =>
      inventoryService.bulkToggleActive(itemIds, isActive),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success(variables.isActive ? 'Selected items activated' : 'Selected items deactivated');
      setSelectedItems([]);
    },
  });

  const handleBulkToggleActive = (isActive: boolean) => {
    const ids = selectedItems.map((i) => i.id);
    bulkToggleMutation.mutate({ itemIds: ids, isActive });
  };

  const handleAdd = () => {
    setSelectedItem(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (item: Item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (item: Item) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      deleteMutation.mutate(itemToDelete.id);
    }
  };

  const handleFilterChange = <K extends keyof BaseRequest>(key: K, value: BaseRequest[K] | '') => {
    setParams((prev) => {
      const updated = { ...prev, [key]: value === '' ? undefined : value, pageNumber: 1 };
      if (key === 'startDate' && !value) {
        updated.endDate = undefined;
      }
      return updated;
    });
  };

  const handleResetFilters = () => {
    setParams({
      pageNumber: 1,
      pageSize: 10,
      searchTerm: '',
      sortColumn: activeTab === 'history' ? 'CompletedAt' : 'CreatedAt',
      sortDirection: 'DESC',
      isCompleted: activeTab === 'history',
    });
    setSearchVal('');
  };

  const handleTabChange = (tab: 'catalog' | 'history') => {
    setActiveTab(tab);
    setExpandedItemId(null);
    setParams((prev) => ({
      ...prev,
      pageNumber: 1,
      isCompleted: tab === 'history',
      sortColumn: tab === 'history' ? 'CompletedAt' : 'CreatedAt',
      sortDirection: 'DESC',
    }));
    setSelectedItems([]);
  };

  const currentPageItems = data?.data || [];
  const allCurrentSelected =
    currentPageItems.length > 0 && currentPageItems.every((item) => selectedItems.some((i) => i.id === item.id));

  const handleSelectAllToggle = () => {
    if (allCurrentSelected) {
      const currentIds = currentPageItems.map((item) => item.id);
      setSelectedItems((prev) => prev.filter((i) => !currentIds.includes(i.id)));
    } else {
      setSelectedItems((prev) => {
        const toAdd = currentPageItems.filter((item) => !prev.some((i) => i.id === item.id));
        return [...prev, ...toAdd];
      });
    }
  };

  const toggleItemSelection = (item: Item) => {
    setSelectedItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      return exists ? prev.filter((i) => i.id !== item.id) : [...prev, item];
    });
  };

  const groupedItems = React.useMemo(() => {
    const groups: Record<string, Item[]> = {};
    currentPageItems.forEach((item) => {
      const dateToUse = activeTab === 'history' && item.completedAt ? item.completedAt : item.createdAt;
      if (!dateToUse) return;
      const dateStr = new Date(dateToUse).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(item);
    });
    return groups;
  }, [currentPageItems, activeTab]);

  const uniqueDates = React.useMemo(() => {
    const dates: string[] = [];
    currentPageItems.forEach((item) => {
      const dateToUse = activeTab === 'history' && item.completedAt ? item.completedAt : item.createdAt;
      if (!dateToUse) return;
      const dateStr = new Date(dateToUse).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      if (!dates.includes(dateStr)) {
        dates.push(dateStr);
      }
    });
    return dates;
  }, [currentPageItems, activeTab]);

  const canEditHistory = user?.role === 'SuperAdmin' || user?.role === 'InventoryManager';

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">
            {activeTab === 'catalog' ? 'Inventory Items' : 'Completed Items History'}
          </h1>
          <p className="text-sm text-himgiri-secondary-dark/60">
            {activeTab === 'catalog'
              ? 'Manage active school kits, textbooks, and stationery items.'
              : 'View fully inwarded stock items and their transaction history.'}
          </p>
        </div>
        {activeTab === 'catalog' && (
          <div className="flex items-center gap-3">
            <AddButton onClick={handleAdd}>Add New Item</AddButton>
          </div>
        )}
      </div>

      <div className="flex border-b border-gray-200">
        <button
          onClick={() => handleTabChange('catalog')}
          className={`px-6 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'catalog'
              ? 'border-himgiri-primary text-himgiri-primary font-black'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
          }`}
        >
          Active Catalog
        </button>
        <button
          onClick={() => handleTabChange('history')}
          className={`px-6 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'history'
              ? 'border-himgiri-primary text-himgiri-primary font-black'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
          }`}
        >
          Items History
          {completedCount > 0 && (
            <span
              className={`px-2 py-0.5 text-[10px] font-black rounded-full transition-colors ${
                activeTab === 'history' ? 'bg-himgiri-primary/10 text-himgiri-primary' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {completedCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'history' && statsData && <ItemHistoryStatsCards stats={statsData} />}

      <ItemBulkActionBar
        selectedCount={selectedItems.length}
        onClearSelection={() => setSelectedItems([])}
        onOpenBulkInward={() => setIsBulkInwardOpen(true)}
        onBulkToggleActive={handleBulkToggleActive}
        isBulkUpdating={bulkToggleMutation.isPending}
      />

      <ItemsFilterBar
        activeTab={activeTab}
        params={params}
        searchVal={searchVal}
        onSearchChange={setSearchVal}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        allCurrentSelected={allCurrentSelected}
        onSelectAllToggle={handleSelectAllToggle}
        categories={categories}
        grades={grades}
      />

      {isLoading ? (
        <LoadingSpinner size="lg" className="min-h-[300px] bg-white rounded-3xl shadow-soft border border-gray-100 p-12" />
      ) : currentPageItems.length === 0 ? (
        <EmptyState
          title="No catalog items found"
          description="Try adjusting your search terms or filters to find what you are looking for."
          icon={Search}
        />
      ) : (
        <ItemGroupList
          activeTab={activeTab}
          uniqueDates={uniqueDates}
          groupedItems={groupedItems}
          selectedItems={selectedItems}
          onToggleSelect={toggleItemSelection}
          expandedItemId={expandedItemId}
          onToggleExpand={(itemId) => setExpandedItemId(expandedItemId === itemId ? null : itemId)}
          canEditHistory={canEditHistory}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      {data && data.meta && data.meta.totalRecords > 0 && (
        <div className="bg-white rounded-3xl shadow-soft border border-gray-100 px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="text-xs font-bold text-himgiri-secondary-dark/50 uppercase tracking-widest">
            Showing <span className="text-gray-900 font-black">{(params.pageNumber - 1) * params.pageSize + 1}</span> to{' '}
            <span className="text-gray-900 font-black">
              {Math.min(params.pageNumber * params.pageSize, data.meta.totalRecords)}
            </span>{' '}
            of <span className="text-gray-900 font-black">{data.meta.totalRecords}</span> results
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl px-4 border-gray-200 font-bold"
              disabled={params.pageNumber === 1}
              onClick={() => setParams((p) => ({ ...p, pageNumber: p.pageNumber - 1 }))}
              icon={ChevronLeft}
            >
              Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl px-4 border-gray-200 font-bold"
              disabled={params.pageNumber * params.pageSize >= data.meta.totalRecords}
              onClick={() => setParams((p) => ({ ...p, pageNumber: p.pageNumber + 1 }))}
              icon={ChevronRight}
              iconPosition="right"
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <ItemModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} item={selectedItem} />

      <BulkInwardModal
        isOpen={isBulkInwardOpen}
        onClose={() => setIsBulkInwardOpen(false)}
        selectedItems={selectedItems}
        onSuccess={() => {
          setIsBulkInwardOpen(false);
          setSelectedItems([]);
        }}
      />

      <ActionModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        variant="delete"
        title="Delete Item"
        message={`Are you sure you want to delete "${itemToDelete?.name}"? This action cannot be undone.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
