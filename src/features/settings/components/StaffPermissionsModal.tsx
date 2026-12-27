import React from 'react';
import { ShieldCheck, X, AlertTriangle, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import type { AdminRole, PermissionCode } from '../../../types';
import type { StaffMember } from '../../../services/staffService';
import { PERMISSION_DESCRIPTIONS } from '../../../utils/permissions';

interface ModuleGroup {
  name: string;
  description: string;
  permissions: PermissionCode[];
}

interface StaffPermissionsModalProps {
  isOpen: boolean;
  staff: StaffMember | null;
  currentUserEmail?: string;
  moduleGroups: ModuleGroup[];
  selectedPermissions: string[];
  isCustomOverride: boolean;
  onTogglePermission: (code: string) => void;
  onResetToDefaults: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  renderRoleBadge: (role: AdminRole) => React.ReactNode;
  isSubmitting: boolean;
}

export default function StaffPermissionsModal({
  isOpen,
  staff,
  currentUserEmail,
  moduleGroups,
  selectedPermissions,
  isCustomOverride,
  onTogglePermission,
  onResetToDefaults,
  onClose,
  onSubmit,
  renderRoleBadge,
  isSubmitting,
}: StaffPermissionsModalProps) {
  if (!isOpen || !staff) return null;

  const isSelf = currentUserEmail?.toLowerCase() === staff.email.toLowerCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-gray-150 space-y-4 animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-start pb-3 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900 flex items-center gap-2">
                Customize Permissions
                {renderRoleBadge(staff.role)}
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                Configure granular overrides for <strong className="text-gray-900">{staff.name}</strong> ({staff.email})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex-shrink-0">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span
                className={clsx(
                  'text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider',
                  isCustomOverride ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                )}
              >
                {isCustomOverride ? 'Custom Override Active' : 'Role Defaults Active'}
              </span>
              <span className="text-xs font-bold text-gray-700">
                {selectedPermissions.length} of 17 Permissions Enabled
              </span>
            </div>
            <p className="text-[11px] text-gray-500 font-medium">
              {isCustomOverride
                ? 'This staff member has tailored privileges overriding their default role.'
                : 'Currently adhering strictly to default role privileges.'}
            </p>
          </div>

          {isCustomOverride && (
            <button
              type="button"
              onClick={onResetToDefaults}
              className="px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200/60 transition-all"
            >
              Reset to Role Defaults
            </button>
          )}
        </div>

        <form onSubmit={onSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1 scrollbar-thin">
          {moduleGroups.map((group) => {
            const groupActiveCount = group.permissions.filter((p) => selectedPermissions.includes(p)).length;
            return (
              <div key={group.name} className="border border-gray-200/80 rounded-2xl overflow-hidden bg-white shadow-xs">
                <div className="px-4 py-2 bg-gray-50/70 border-b border-gray-150 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-gray-800 uppercase tracking-wider">{group.name}</span>
                    <p className="text-[10px] text-gray-500 font-medium">{group.description}</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600">
                    {groupActiveCount} / {group.permissions.length}
                  </span>
                </div>

                <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {group.permissions.map((permCode) => {
                    const permInfo = PERMISSION_DESCRIPTIONS[permCode];
                    const isChecked = selectedPermissions.includes(permCode);
                    const isSelfDisabled = isSelf && permCode === 'staff:manage';

                    return (
                      <label
                        key={permCode}
                        className={clsx(
                          'flex items-start gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer select-none',
                          isChecked
                            ? 'bg-purple-50/40 border-purple-200 text-gray-900'
                            : 'bg-white border-gray-150 hover:bg-gray-50/60 text-gray-600',
                          isSelfDisabled && 'opacity-60 cursor-not-allowed'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isSelfDisabled}
                          onChange={() => onTogglePermission(permCode)}
                          className="mt-0.5 rounded text-purple-600 focus:ring-purple-500 border-gray-300 h-4 w-4"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold truncate text-gray-900">{permInfo.name}</span>
                            <span className="text-[9px] font-mono text-gray-400 font-bold">{permCode}</span>
                          </div>
                          <p className="text-[10px] text-gray-500 leading-tight mt-0.5 line-clamp-2">
                            {permInfo.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {isSelf && (
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-800 font-medium leading-relaxed">
                You are editing your own account. For security reasons, your <code>staff:manage</code> permission cannot be revoked from this modal.
              </p>
            </div>
          )}

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3 flex-shrink-0">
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
              className="flex items-center gap-1.5 px-5 py-2.5 bg-himgiri-primary text-white rounded-xl text-xs font-bold hover:bg-himgiri-primary-dark transition-all shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Permissions
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
