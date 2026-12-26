import React from 'react';
import { UserPlus, X, Eye, EyeOff, Loader2 } from 'lucide-react';
import type { AdminRole } from '../../../types';

interface AddStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  name: string;
  onNameChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  role: AdminRole;
  onRoleChange: (value: AdminRole) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  isSubmitting: boolean;
}

export default function AddStaffModal({
  isOpen,
  onClose,
  onSubmit,
  name,
  onNameChange,
  email,
  onEmailChange,
  role,
  onRoleChange,
  password,
  onPasswordChange,
  showPassword,
  onToggleShowPassword,
  isSubmitting,
}: AddStaffModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-150 space-y-5 animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">Add Staff Member</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Create administrative credentials</p>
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
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Full Name</label>
            <input
              type="text"
              placeholder="e.g. Ramesh Kulkarni"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-himgiri-primary focus:ring-2 focus:ring-himgiri-primary/20 transition-all"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Email Address</label>
            <input
              type="email"
              placeholder="staff@school.edu"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-himgiri-primary focus:ring-2 focus:ring-himgiri-primary/20 transition-all"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Administrative Role</label>
            <select
              value={role}
              onChange={(e) => onRoleChange(e.target.value as AdminRole)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold bg-white focus:outline-none focus:border-himgiri-primary focus:ring-2 focus:ring-himgiri-primary/20 transition-all"
            >
              <option value="OrderManager">Order Manager (Order fulfillment & dispatch only)</option>
              <option value="InventoryManager">Inventory Manager (Catalog & stock inwarding only)</option>
              <option value="SuperAdmin">SuperAdmin (Full system access & reports)</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Initial Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Min 8 characters"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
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
              Create Staff Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
