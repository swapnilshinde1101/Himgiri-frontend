import React from 'react';
import { KeyRound, X, Eye, EyeOff, AlertTriangle, Loader2 } from 'lucide-react';
import type { StaffMember } from '../../../services/staffService';

interface ResetPasswordModalProps {
  isOpen: boolean;
  staff: StaffMember | null;
  newPassword: string;
  onNewPasswordChange: (value: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

export default function ResetPasswordModal({
  isOpen,
  staff,
  newPassword,
  onNewPasswordChange,
  showPassword,
  onToggleShowPassword,
  onClose,
  onSubmit,
  isSubmitting,
}: ResetPasswordModalProps) {
  if (!isOpen || !staff) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-150 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">Reset Password</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{staff.email}</p>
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
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">New Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter min 8 characters"
                value={newPassword}
                onChange={(e) => onNewPasswordChange(e.target.value)}
                className="w-full pl-3.5 pr-10 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-himgiri-primary focus:ring-2 focus:ring-himgiri-primary/20 transition-all font-mono"
                required
              />
              <button
                type="button"
                onClick={onToggleShowPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="p-3 bg-blue-50 rounded-2xl border border-blue-200/60 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-blue-800 font-medium leading-relaxed">
              Resetting the password will terminate all active login sessions and clear any failed login lockouts immediately.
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
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-all disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Confirm Password Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
