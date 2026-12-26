import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Copy, Save, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import type { PaymentMode } from '../../types';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function PaymentSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['payment-settings'],
    queryFn: () => tenantService.getPaymentSettings(),
  });

  const [paymentMode, setPaymentMode] = useState<PaymentMode>('PlatformManaged');
  const [provider, setProvider] = useState('Jodo');
  const [baseUrl, setBaseUrl] = useState('');
  const [subMerchantId, setSubMerchantId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(false);

  useEffect(() => {
    if (!data) return;
    setPaymentMode(data.paymentMode);
    setProvider(data.provider || 'Jodo');
    setBaseUrl(data.baseUrl || '');
    setSubMerchantId(data.subMerchantId || '');
    setIsEnabled(data.isEnabled);
    setIsLiveMode(data.isLiveMode);
    setApiKey('');
    setWebhookSecret('');
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      tenantService.updatePaymentSettings({
        paymentMode,
        provider: provider.trim() || 'Jodo',
        baseUrl: baseUrl.trim() || undefined,
        subMerchantId: subMerchantId.trim() || undefined,
        apiKey: apiKey.trim() || undefined,
        webhookSecret: webhookSecret.trim() || undefined,
        isEnabled,
        isLiveMode,
      }),
    onSuccess: () => {
      toast.success('Payment settings saved');
      setApiKey('');
      setWebhookSecret('');
      qc.invalidateQueries({ queryKey: ['payment-settings'] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveMutation.mutate();
      }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6 max-w-3xl"
    >
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-black text-gray-900">Payment Gateway Configuration</h2>
          <p className="text-xs text-gray-500">
            Secrets are encrypted at rest and never returned after saving.
          </p>
        </div>
      </div>

      {data?.webhookUrl && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Dedicated Webhook URL
          </span>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono text-gray-800 break-all flex-1">{data.webhookUrl}</code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(data.webhookUrl);
                toast.success('Webhook URL copied');
              }}
              className="p-2 rounded-lg hover:bg-gray-200 text-gray-600"
              title="Copy webhook URL"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Payment Mode</label>
          <select
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="PlatformManaged">Platform Managed</option>
            <option value="TenantOwnGateway">Bring Your Own Merchant Keys</option>
          </select>
        </div>

        <Input
          label="Provider"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          placeholder="Jodo"
        />

        <Input
          label="Gateway Base URL (optional)"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="https://pay.jodo.in"
        />

        <Input
          label="Sub-Merchant ID (optional)"
          value={subMerchantId}
          onChange={(e) => setSubMerchantId(e.target.value)}
        />
      </div>

      {paymentMode === 'TenantOwnGateway' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <div className="space-y-1">
            <Input
              label="API Key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={data?.hasApiKey ? '•••••••• (saved — leave blank to keep)' : 'Enter merchant API key'}
            />
            {data?.hasApiKey && (
              <p className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
                <ShieldCheck className="h-3.5 w-3.5" /> Encrypted API key stored
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Input
              label="Webhook Secret"
              type="password"
              value={webhookSecret}
              onChange={(e) => setWebhookSecret(e.target.value)}
              placeholder={data?.hasWebhookSecret ? '•••••••• (saved — leave blank to keep)' : 'Enter webhook secret'}
            />
            {data?.hasWebhookSecret && (
              <p className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
                <ShieldCheck className="h-3.5 w-3.5" /> Encrypted secret stored
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
          <input type="checkbox" checked={isEnabled} onChange={(e) => setIsEnabled(e.target.checked)} className="h-4 w-4 rounded" />
          Gateway Enabled
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
          <input type="checkbox" checked={isLiveMode} onChange={(e) => setIsLiveMode(e.target.checked)} className="h-4 w-4 rounded" />
          Live Mode
        </label>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100">
        <Button type="submit" isLoading={saveMutation.isPending} className="gap-2">
          <Save className="h-4 w-4" />
          Save Payment Settings
        </Button>
      </div>
    </form>
  );
}
