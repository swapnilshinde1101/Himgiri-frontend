import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Save, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import {
  whatsappSettingsSchema,
  type WhatsAppSettingsFormValues,
} from '../../utils/tenantSchemas';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function WhatsAppSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['whatsapp-settings'],
    queryFn: () => tenantService.getWhatsAppSettings(),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<WhatsAppSettingsFormValues>({
    resolver: zodResolver(whatsappSettingsSchema),
    defaultValues: {
      provider: 'Simulated',
      senderName: '',
      apiUrl: '',
      phoneNumberId: '',
      apiKey: '',
      isEnabled: false,
    },
  });

  useEffect(() => {
    if (!data) return;
    reset({
      provider: data.provider || 'Simulated',
      apiUrl: data.apiUrl || '',
      phoneNumberId: data.phoneNumberId || '',
      senderName: data.senderName || '',
      apiKey: '',
      isEnabled: data.isEnabled,
    });
  }, [data, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: WhatsAppSettingsFormValues) =>
      tenantService.updateWhatsAppSettings({
        provider: values.provider.trim() || 'Simulated',
        apiUrl: values.apiUrl.trim() || undefined,
        apiKey: values.apiKey.trim() || undefined,
        phoneNumberId: values.phoneNumberId.trim() || undefined,
        senderName: values.senderName.trim() || undefined,
        isEnabled: values.isEnabled,
      }),
    onSuccess: () => {
      toast.success('WhatsApp settings saved');
      setValue('apiKey', '');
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
      noValidate
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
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
            {...register('provider')}
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Simulated">Simulated (Log Only)</option>
            <option value="CloudApi">WhatsApp Cloud API / Custom</option>
          </select>
        </div>

        <Input
          label="Sender Name"
          error={errors.senderName?.message}
          {...register('senderName')}
        />

        <Input
          label="API Endpoint URL"
          placeholder="https://graph.facebook.com/..."
          error={errors.apiUrl?.message}
          {...register('apiUrl')}
        />

        <Input
          label="Phone Number ID"
          error={errors.phoneNumberId?.message}
          {...register('phoneNumberId')}
        />
      </div>

      <div className="space-y-1 max-w-md">
        <Input
          label="API Key / Bearer Token"
          type="password"
          placeholder={data?.hasApiKey ? '•••••••• (saved — leave blank to keep)' : 'Enter API token'}
          error={errors.apiKey?.message}
          {...register('apiKey')}
        />
        {data?.hasApiKey && (
          <p className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
            <ShieldCheck className="h-3.5 w-3.5" /> Encrypted API key stored
          </p>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
        <input type="checkbox" {...register('isEnabled')} className="h-4 w-4 rounded" />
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
