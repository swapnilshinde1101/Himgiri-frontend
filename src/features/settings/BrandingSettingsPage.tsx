import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Palette, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import {
  brandingSettingsSchema,
  type BrandingSettingsFormValues,
} from '../../utils/tenantSchemas';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function BrandingSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['branding-settings'],
    queryFn: () => tenantService.getBrandingSettings(),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BrandingSettingsFormValues>({
    resolver: zodResolver(brandingSettingsSchema),
    defaultValues: {
      storefrontTitle: '',
      supportEmail: '',
      logoUrl: '',
      faviconUrl: '',
      supportPhone: '',
      footerText: '',
      invoiceFooterNote: '',
      primaryColor: '#0F172A',
      secondaryColor: '#4F46E5',
      accentColor: '#10B981',
    },
  });

  useEffect(() => {
    if (!data) return;
    reset({
      storefrontTitle: data.storefrontTitle || '',
      logoUrl: data.logoUrl || '',
      faviconUrl: data.faviconUrl || '',
      primaryColor: data.primaryColor || '#0F172A',
      secondaryColor: data.secondaryColor || '#4F46E5',
      accentColor: data.accentColor || '#10B981',
      supportEmail: data.supportEmail || '',
      supportPhone: data.supportPhone || '',
      footerText: data.footerText || '',
      invoiceFooterNote: data.invoiceFooterNote || '',
    });
  }, [data, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: BrandingSettingsFormValues) =>
      tenantService.updateBrandingSettings({
        storefrontTitle: values.storefrontTitle.trim(),
        logoUrl: values.logoUrl.trim() || null,
        faviconUrl: values.faviconUrl.trim() || null,
        primaryColor: values.primaryColor,
        secondaryColor: values.secondaryColor,
        accentColor: values.accentColor,
        supportEmail: values.supportEmail.trim() || null,
        supportPhone: values.supportPhone.trim() || null,
        footerText: values.footerText.trim() || null,
        invoiceFooterNote: values.invoiceFooterNote.trim() || null,
      }),
    onSuccess: () => {
      toast.success('Branding settings saved');
      qc.invalidateQueries({ queryKey: ['branding-settings'] });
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
        <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
          <Palette className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-black text-gray-900">Storefront & Document Branding</h2>
          <p className="text-xs text-gray-500">
            Applied to your public storefront, transactional emails, and invoice/challan PDFs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Storefront Title"
          error={errors.storefrontTitle?.message}
          {...register('storefrontTitle')}
        />
        <Input
          label="Support Email"
          type="email"
          error={errors.supportEmail?.message}
          {...register('supportEmail')}
        />
        <Input
          label="Logo URL"
          placeholder="https://..."
          error={errors.logoUrl?.message}
          {...register('logoUrl')}
        />
        <Input
          label="Favicon URL"
          placeholder="https://..."
          error={errors.faviconUrl?.message}
          {...register('faviconUrl')}
        />
        <Input
          label="Support Phone"
          error={errors.supportPhone?.message}
          {...register('supportPhone')}
        />
        <Input
          label="Footer Text"
          error={errors.footerText?.message}
          {...register('footerText')}
        />
      </div>

      <Input
        label="Invoice / Delivery Challan Footer Note"
        error={errors.invoiceFooterNote?.message}
        {...register('invoiceFooterNote')}
      />

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Primary</label>
          <input
            type="color"
            {...register('primaryColor')}
            className="h-10 w-full rounded-md border border-gray-300 cursor-pointer"
          />
          {errors.primaryColor && <p className="text-xs text-red-500">{errors.primaryColor.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Secondary</label>
          <input
            type="color"
            {...register('secondaryColor')}
            className="h-10 w-full rounded-md border border-gray-300 cursor-pointer"
          />
          {errors.secondaryColor && <p className="text-xs text-red-500">{errors.secondaryColor.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Accent</label>
          <input
            type="color"
            {...register('accentColor')}
            className="h-10 w-full rounded-md border border-gray-300 cursor-pointer"
          />
          {errors.accentColor && <p className="text-xs text-red-500">{errors.accentColor.message}</p>}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100">
        <Button type="submit" isLoading={saveMutation.isPending} className="gap-2">
          <Save className="h-4 w-4" />
          Save Branding
        </Button>
      </div>
    </form>
  );
}
