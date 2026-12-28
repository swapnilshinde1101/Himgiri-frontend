import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Copy, Save, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import {
  paymentSettingsSchema,
  type PaymentSettingsFormValues,
} from '../../utils/tenantSchemas';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function PaymentSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['payment-settings'],
    queryFn: () => tenantService.getPaymentSettings(),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PaymentSettingsFormValues>({
    resolver: zodResolver(paymentSettingsSchema),
    defaultValues: {
      paymentMode: 'PlatformManaged',
      provider: 'Jodo',
      baseUrl: '',
      subMerchantId: '',
      apiKey: '',
      webhookSecret: '',
      isEnabled: false,
      isLiveMode: false,
    },
  });

  const paymentMode = watch('paymentMode');

  useEffect(() => {
    if (!data) return;
    reset({
      paymentMode: data.paymentMode,
      provider: data.provider || 'Jodo',
      baseUrl: data.baseUrl || '',
      subMerchantId: data.subMerchantId || '',
      apiKey: '',
      webhookSecret: '',
      isEnabled: data.isEnabled,
      isLiveMode: data.isLiveMode,
    });
  }, [data, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: PaymentSettingsFormValues) =>
      tenantService.updatePaymentSettings({
        paymentMode: values.paymentMode,
        provider: values.provider.trim() || 'Jodo',
        baseUrl: values.baseUrl.trim() || undefined,
        subMerchantId: values.subMerchantId.trim() || undefined,
        apiKey: values.apiKey.trim() || undefined,
        webhookSecret: values.webhookSecret.trim() || undefined,
        isEnabled: values.isEnabled,
        isLiveMode: values.isLiveMode,
      }),
    onSuccess: () => {
      toast.success('Payment settings saved');
      setValue('apiKey', '');
      setValue('webhookSecret', '');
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
      noValidate
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6 max-w-3xl mx-auto"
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
            {...register('paymentMode')}
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="PlatformManaged">Platform Managed</option>
            <option value="TenantOwnGateway">Bring Your Own Merchant Keys</option>
          </select>
        </div>

        <Input
          label="Provider"
          placeholder="Jodo"
          error={errors.provider?.message}
          {...register('provider')}
        />

        <Input
          label="Gateway Base URL (optional)"
          placeholder="https://pay.jodo.in"
          error={errors.baseUrl?.message}
          {...register('baseUrl')}
        />

        <Input
          label="Sub-Merchant ID (optional)"
          error={errors.subMerchantId?.message}
          {...register('subMerchantId')}
        />
      </div>

      {paymentMode === 'TenantOwnGateway' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <div className="space-y-1">
            <Input
              label="API Key"
              type="password"
              placeholder={data?.hasApiKey ? '•••••••• (saved — leave blank to keep)' : 'Enter merchant API key'}
              error={errors.apiKey?.message}
              {...register('apiKey')}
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
              placeholder={data?.hasWebhookSecret ? '•••••••• (saved — leave blank to keep)' : 'Enter webhook secret'}
              error={errors.webhookSecret?.message}
              {...register('webhookSecret')}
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
          <input type="checkbox" {...register('isEnabled')} className="h-4 w-4 rounded" />
          Gateway Enabled
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
          <input type="checkbox" {...register('isLiveMode')} className="h-4 w-4 rounded" />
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
