import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, LockOpen, KeyRound, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { platformOpsService } from '../../../services/platformOpsService';
import type { PlatformTenantStaff } from '../../../types';
import Button from '../../../components/shared/Button';
import Input from '../../../components/shared/forms/Input';

interface Props {
  tenantId: string;
  staff: PlatformTenantStaff[];
}

export default function TenantStaffPanel({ tenantId, staff }: Props) {
  const qc = useQueryClient();
  const [resetTarget, setResetTarget] = useState<PlatformTenantStaff | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [reason, setReason] = useState('');

  const unlockMutation = useMutation({
    mutationFn: (userId: string) => platformOpsService.unlockTenantStaff(tenantId, userId),
    onSuccess: () => {
      toast.success('Account unlocked');
      qc.invalidateQueries({ queryKey: ['platform-tenant-staff', tenantId] });
      qc.invalidateQueries({ queryKey: ['platform-tenant-audit-logs', tenantId] });
    },
  });

  const resetMutation = useMutation({
    mutationFn: () =>
      platformOpsService.resetTenantStaffPassword(tenantId, resetTarget!.userId, newPassword, reason),
    onSuccess: () => {
      toast.success('Password reset and active sessions revoked');
      setResetTarget(null);
      setNewPassword('');
      setReason('');
      qc.invalidateQueries({ queryKey: ['platform-tenant-staff', tenantId] });
      qc.invalidateQueries({ queryKey: ['platform-tenant-audit-logs', tenantId] });
    },
  });

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    resetMutation.mutate();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-black text-gray-900">Staff & Support Controls</h2>
        </div>
        <span className="text-xs font-bold text-gray-500">{staff.length} member(s)</span>
      </div>

      {staff.length === 0 ? (
        <p className="text-sm text-gray-500">No staff accounts assigned to this organization.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider">
                <th className="py-2 pr-3 font-bold">User</th>
                <th className="py-2 pr-3 font-bold">Role</th>
                <th className="py-2 pr-3 font-bold">Status</th>
                <th className="py-2 pr-3 font-bold">Last Login (IST)</th>
                <th className="py-2 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {staff.map((m) => (
                <tr key={m.userId} className="text-gray-700 align-middle">
                  <td className="py-2.5 pr-3">
                    <p className="font-bold text-gray-900">{m.name}</p>
                    <p className="text-[11px] font-mono text-gray-500">{m.email}</p>
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className="font-semibold">{m.role}</span>
                    {m.isPrimaryAdmin && (
                      <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                        Primary
                      </span>
                    )}
                    {m.isPlatformSuperAdmin && (
                      <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                        Platform
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    {m.isLockedOut ? (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                        Locked
                      </span>
                    ) : !m.isUserActive || !m.isMembershipActive ? (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                        Inactive
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap text-gray-500 font-mono text-[11px]">
                    {m.lastLoginAt
                      ? new Intl.DateTimeFormat('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(m.lastLoginAt))
                      : 'Never'}
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      {m.isLockedOut && (
                        <button
                          type="button"
                          onClick={() => unlockMutation.mutate(m.userId)}
                          disabled={unlockMutation.isPending}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-bold hover:bg-amber-100"
                        >
                          <LockOpen className="h-3.5 w-3.5" />
                          Unlock
                        </button>
                      )}
                      {!m.isPlatformSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(m);
                            setNewPassword('');
                            setReason('');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-50 text-gray-700 border border-gray-200 font-bold hover:bg-gray-100"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Reset Password
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-black text-gray-900">Reset Staff Password</h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleResetSubmit} className="p-6 space-y-4">
              <p className="text-xs text-gray-600">
                Setting a temporary password for <strong>{resetTarget.name}</strong> ({resetTarget.email}) revokes all active sessions immediately.
              </p>
              <Input
                label="New Temporary Password (min 8 chars)"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <Input
                label="Support Ticket / Reason (optional)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Principal locked out before kit launch"
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setResetTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={resetMutation.isPending}>
                  Reset & Revoke Sessions
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
