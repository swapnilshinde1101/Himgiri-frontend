import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, Plus, X, PauseCircle, PlayCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { platformOpsService } from '../../services/platformOpsService';
import { useAuthStore } from '../../store/authStore';
import type { PlatformOperator } from '../../types';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Button from '../../components/shared/Button';
import Input from '../../components/shared/forms/Input';
import ActionModal from '../../components/shared/ActionModal';

export default function PlatformAdminsPage() {
  const qc = useQueryClient();
  const currentUserEmail = useAuthStore((s) => s.user?.email)?.toLowerCase();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusTarget, setStatusTarget] = useState<PlatformOperator | null>(null);
  const [statusReason, setStatusReason] = useState('');

  const { data: operators = [], isLoading } = useQuery({
    queryKey: ['platform-admins'],
    queryFn: () => platformOpsService.getOperators(),
  });

  const createMutation = useMutation({
    mutationFn: () => platformOpsService.createOperator({ name: name.trim(), email: email.trim(), password: password.trim() }),
    onSuccess: () => {
      toast.success('Platform operator created');
      setIsAddOpen(false);
      setName('');
      setEmail('');
      setPassword('');
      qc.invalidateQueries({ queryKey: ['platform-admins'] });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive, reason }: { id: string; isActive: boolean; reason?: string }) =>
      platformOpsService.updateOperatorStatus(id, isActive, reason),
    onSuccess: () => {
      toast.success('Operator status updated');
      qc.invalidateQueries({ queryKey: ['platform-admins'] });
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    if (password.trim().length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    createMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-indigo-600" />
            Platform Operators
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage global SaaS administrator accounts with cross-tenant platform access.
          </p>
        </div>

        <Button onClick={() => setIsAddOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Operator
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 uppercase tracking-wider font-black">
                <th className="px-6 py-3">Operator</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Login (IST)</th>
                <th className="px-4 py-3 text-right">Orgs</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {operators.map((op) => {
                const isSelf = currentUserEmail === op.email.toLowerCase();
                return (
                  <tr key={op.id} className="hover:bg-gray-50/40">
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-gray-900">
                        {op.name}
                        {isSelf && (
                          <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] font-mono text-gray-500">{op.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      {op.isLockedOut ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                          Locked
                        </span>
                      ) : op.isActive ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                          Disabled
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-gray-500">
                      {op.lastLoginAt
                        ? new Intl.DateTimeFormat('en-IN', {
                            timeZone: 'Asia/Kolkata',
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(op.lastLoginAt))
                        : 'Never'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-gray-700">{op.organizationCount}</td>
                    <td className="px-6 py-3.5 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => {
                            setStatusTarget(op);
                            setStatusReason('');
                          }}
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border ${
                            op.isActive
                              ? 'text-red-700 bg-red-50 border-red-200 hover:bg-red-100'
                              : 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          {op.isActive ? <PauseCircle className="h-3.5 w-3.5" /> : <PlayCircle className="h-3.5 w-3.5" />}
                          {op.isActive ? 'Disable' : 'Enable'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-black text-gray-900">Add Platform Operator</h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input
                label="Initial Password (min 8 chars)"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={createMutation.isPending}>
                  Create Operator
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ActionModal
        isOpen={!!statusTarget}
        onClose={() => {
          setStatusTarget(null);
          setStatusReason('');
        }}
        onConfirm={() => {
          if (!statusTarget) return;
          statusMutation.mutate({
            id: statusTarget.id,
            isActive: !statusTarget.isActive,
            reason: statusReason.trim() || undefined,
          });
          setStatusTarget(null);
          setStatusReason('');
        }}
        reason={statusReason}
        onReasonChange={setStatusReason}
        variant={statusTarget?.isActive ? 'warning' : 'success'}
        title={statusTarget?.isActive ? `Disable ${statusTarget.name}?` : `Enable ${statusTarget?.name}?`}
        message={
          statusTarget?.isActive
            ? 'This revokes all active sessions immediately and blocks platform login until re-enabled.'
            : 'This restores global platform administrator access for this operator.'
        }
        confirmText={statusTarget?.isActive ? 'Disable Operator' : 'Enable Operator'}
      />
    </div>
  );
}
