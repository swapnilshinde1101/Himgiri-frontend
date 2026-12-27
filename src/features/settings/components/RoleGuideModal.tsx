import { Shield, ShieldAlert, Package, ShoppingBag, X } from 'lucide-react';

interface RoleGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RoleGuideModal({ isOpen, onClose }: RoleGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-gray-150 space-y-5 animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">Role Permissions Reference</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Access privileges and restrictions</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs max-h-[70vh] overflow-y-auto pr-1 scrollbar-thin">
          <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-purple-700" />
                <span className="font-black text-purple-900 text-sm">SuperAdmin</span>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-200 text-purple-800">
                17 of 17 Permissions (Full Control)
              </span>
            </div>
            <p className="text-purple-800 leading-relaxed font-medium text-[11px]">
              Unrestricted system authority across all modules: item catalog, inventory stock, order fulfillment, refund processing, accounts & GST reporting, vendor settings, and staff credentials.
            </p>
            <div className="flex flex-wrap gap-1 pt-1">
              {['catalog:*', 'stock:*', 'orders:*', 'orders:refund', 'reports:*', 'settings:*', 'staff:manage'].map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white text-purple-700 border border-purple-200">
                  ✓ {p}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-amber-700" />
                <span className="font-black text-amber-900 text-sm">Inventory Manager</span>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-200 text-amber-800">
                7 Granular Permissions
              </span>
            </div>
            <p className="text-amber-800 leading-relaxed font-medium text-[11px]">
              Responsible for textbook and stationery catalog, grades, categories, school kit bundles, stock adjustments, and inwarding shipments.
            </p>
            <div className="flex flex-wrap gap-1 pt-1">
              {['catalog:view', 'catalog:manage', 'catalog:edit_pricing', 'stock:view', 'stock:inward', 'stock:adjust', 'reports:inventory'].map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white text-amber-700 border border-amber-200">
                  ✓ {p}
                </span>
              ))}
              {['orders:view', 'orders:refund', 'staff:manage'].map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-gray-100 text-gray-400 line-through border border-gray-200">
                  ✕ {p}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-blue-700" />
                <span className="font-black text-blue-900 text-sm">Order Manager</span>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-200 text-blue-800">
                6 Granular Permissions
              </span>
            </div>
            <p className="text-blue-800 leading-relaxed font-medium text-[11px]">
              Handles customer order fulfillment workflow (Confirmed ➔ Packed ➔ Dispatched ➔ Delivered), internal packing notes, packing slip generation, and CSV order exports.
            </p>
            <div className="flex flex-wrap gap-1 pt-1">
              {['orders:view', 'orders:fulfill', 'orders:notes', 'orders:export', 'catalog:view', 'stock:view'].map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white text-blue-700 border border-blue-200">
                  ✓ {p}
                </span>
              ))}
              {['orders:refund', 'stock:adjust', 'catalog:manage', 'staff:manage'].map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-gray-100 text-gray-400 line-through border border-gray-200">
                  ✕ {p}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl text-xs hover:bg-gray-200 transition-all"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
}
