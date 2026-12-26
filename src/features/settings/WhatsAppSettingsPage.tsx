import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Save, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function WhatsAppSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['whatsapp-settings'],
    queryFn: () => tenantService.getWhatsAppSettings(),
  });

  const [provider, setProvider] = useState('Simulated');
  const [apiUrl, setApiUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [phoneNumberId, setPhoneNumberId] = useState('');
  const [senderName, setSenderName] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    if (!data) return;
    setProvider(data.provider || 'Simulated');
    setApiUrl(data.apiUrl || '');
    setPhoneNumberId(data.phoneNumberId || '');
    setSenderName(data.senderName || '');
    setIsEnabled(data.isEnabled);
    setApiKey('');
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      tenantService.updateWhatsAppSettings({
        provider: provider.trim() || 'Simulated',
        apiUrl: apiUrl.trim() || undefined,
        apiKey: apiKey.trim() || undefined,
        phoneNumberId: phoneNumberId.trim() || undefined,
        senderName: senderName.trim() || undefined,
        isEnabled,
      }),
    onSuccess: () => {
      toast.success('WhatsApp settings saved');
      setApiKey('');
      qc.invalidateQueries({ queryKey: ['whatsapp-settings'] });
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
        <div className="p-2.5 rounded-xl bg-green-50 text-green-600">
          <MessageCircle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-black text-gray-900">WhatsApp Notification Settings</h2>
          <p className="text-xs text-gray-500">
            Configure order confirmation and dispatch alerts for your organization.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Provider</label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Simulated">Simulated (Log Only)</option>
            <option value="CloudApi">WhatsApp Cloud API / Custom</option>
          </select>
        </div>

        <Input
          label="Sender Name"
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
        />

        <Input
          label="API Endpoint URL"
          value={apiUrl}
          onChange={(e) => setApiUrl(e.target.value)}
          placeholder="https://graph.facebook.com/..."
        />

        <Input
          label="Phone Number ID"
          value={phoneNumberId}
          onChange={(e) => setPhoneNumberId(e.target.value)}
        />
      </div>

      <div className="space-y-1 max-w-md">
        <Input
          label="API Key / Bearer Token"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={data?.hasApiKey ? '•••••••• (saved — leave blank to keep)' : 'Enter API token'}
        />
        {data?.hasApiKey && (
          <p className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
            <ShieldCheck className="h-3.5 w-3.5" /> Encrypted API key stored
          </p>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
        <input type="checkbox" checked={isEnabled} onChange={(e) => setIsEnabled(e.target.checked)} className="h-4 w-4 rounded" />
        Enable WhatsApp Notifications
      </label>

      <div className="flex justify-end pt-4 border-t border-gray-100">
        <Button type="submit" isLoading={saveMutation.isPending} className="gap-2">
          <Save className="h-4 w-4" />
          Save WhatsApp Settings
        </Button>
      </div>
    </form>
  );
}
