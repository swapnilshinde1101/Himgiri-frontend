import React from 'react';
import { ShieldCheck, X, AlertTriangle, Loader2 } from 'lucide-react';
import type { AdminRole } from '../../../types';
import type { StaffMember } from '../../../services/staffService';

interface EditRoleModalProps {
  isOpen: boolean;
  staff: StaffMember | null;
  newRole: AdminRole;
  onNewRoleChange: (role: AdminRole) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

export default function EditRoleModal({
  isOpen,
  staff,
  newRole,
  onNewRoleChange,
  onClose,
  onSubmit,
  isSubmitting,
}: EditRoleModalProps) {
  if (!isOpen || !staff) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-150 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">Change Staff Role</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{staff.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Select New Role</label>
            <select
              value={newRole}
              onChange={(e) => onNewRoleChange(e.target.value as AdminRole)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold bg-white focus:outline-none focus:border-himgiri-primary focus:ring-2 focus:ring-himgiri-primary/20 transition-all"
            >
              <option value="SuperAdmin">SuperAdmin (Full Access)</option>
              <option value="InventoryManager">Inventory Manager (Catalog & Stock)</option>
              <option value="OrderManager">Order Manager (Order Fulfillment)</option>
            </select>
          </div>

          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/60 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-800 font-medium leading-relaxed">
              Changing roles will terminate active login sessions for this account, requiring them to re-login with updated permissions.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 bg-himgiri-primary text-white rounded-xl text-xs font-bold hover:bg-himgiri-primary-dark transition-all disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save New Role
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
