import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Mail, ShieldCheck, Building2, User as UserIcon } from 'lucide-react';
import type { AuthUser } from '../../types';
import Button from '../shared/Button';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AuthUser;
  isPlatformRoute: boolean;
}

export default function ProfileModal({ isOpen, onClose, user, isPlatformRoute }: ProfileModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const initial = user.name?.trim()?.charAt(0)?.toUpperCase() || 'U';
  const orgs = user.organizations || [];

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="My Profile">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-black text-gray-900">My Profile</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close profile"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-xl font-black border border-indigo-100">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-black text-gray-900 truncate">{user.name}</p>
              <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                {user.isPlatformSuperAdmin && (isPlatformRoute || !user.activeOrganizationId)
                  ? 'Platform SuperAdmin'
                  : user.role}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
              <UserIcon className="h-4 w-4 text-gray-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Display Name</p>
                <p className="font-semibold text-gray-800 truncate">{user.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
              <Mail className="h-4 w-4 text-gray-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Email Address</p>
                <p className="font-semibold text-gray-800 truncate font-mono text-xs">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
              <ShieldCheck className="h-4 w-4 text-gray-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Active Scope</p>
                <p className="font-semibold text-gray-800 truncate">
                  {user.activeOrganizationName
                    ? `${user.activeOrganizationName}${user.isImpersonated ? ' (Impersonated)' : ''}`
                    : 'Global Platform Console'}
                </p>
              </div>
            </div>
          </div>

          {orgs.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Assigned Organizations ({orgs.length})
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {orgs.map((org) => (
                  <div
                    key={org.id}
                    className="flex items-center justify-between gap-2 bg-gray-50/70 border border-gray-100 rounded-xl px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                      <span className="font-bold text-gray-800 truncate">{org.name}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600 shrink-0">
                      {org.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50/80 px-6 py-4 flex justify-end border-t border-gray-100">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
