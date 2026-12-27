import Button from '../../../components/shared/Button';

interface ItemBulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onOpenBulkInward: () => void;
  onBulkToggleActive: (isActive: boolean) => void;
  isBulkUpdating: boolean;
}

export default function ItemBulkActionBar({
  selectedCount,
  onClearSelection,
  onOpenBulkInward,
  onBulkToggleActive,
  isBulkUpdating,
}: ItemBulkActionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 md:right-8 lg:right-12 z-[40] w-auto max-w-[calc(100%-2rem)] flex flex-col sm:flex-row sm:items-center justify-between bg-white/95 backdrop-blur border-2 border-blue-100 rounded-2xl px-5 py-3.5 animate-in slide-in-from-bottom-8 duration-300 shadow-2xl gap-4">
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />
        <span className="text-xs font-black text-gray-900 tracking-tight">
          {selectedCount} item(s) selected
        </span>
        <button
          onClick={onClearSelection}
          className="text-xs text-blue-600 hover:text-blue-800 hover:underline font-bold ml-2"
        >
          Clear Selection
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          onClick={onOpenBulkInward}
          className="px-3.5 py-1.5 h-auto text-xs bg-himgiri-primary hover:bg-himgiri-primary-dark text-white rounded-xl font-bold shadow-md shadow-blue-100"
        >
          Update Stock
        </Button>

        <Button
          variant="outline"
          onClick={() => onBulkToggleActive(true)}
          isLoading={isBulkUpdating}
          className="px-3.5 py-1.5 h-auto text-xs border-blue-200 text-blue-700 hover:bg-blue-100/50 rounded-xl font-bold"
        >
          Activate
        </Button>

        <Button
          variant="outline"
          onClick={() => onBulkToggleActive(false)}
          isLoading={isBulkUpdating}
          className="px-3.5 py-1.5 h-auto text-xs border-blue-200 text-blue-700 hover:bg-blue-100/50 rounded-xl font-bold"
        >
          Deactivate
        </Button>
      </div>
    </div>
  );
}
