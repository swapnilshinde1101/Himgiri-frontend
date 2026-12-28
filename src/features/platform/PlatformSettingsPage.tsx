import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import {
  platformSettingsSchema,
  type PlatformSettingsFormValues,
} from '../../utils/tenantSchemas';
import PlatformLogo from '../../components/shared/PlatformLogo';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function PlatformSettingsPage() {
  const qc = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['platform-settings'],
    queryFn: () => tenantService.platform.getSettings(),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<PlatformSettingsFormValues>({
    resolver: zodResolver(platformSettingsSchema),
    defaultValues: {
      appName: '',
      tagline: '',
      logoUrl: '',
      faviconUrl: '',
      supportEmail: '',
      poweredByText: '',
      alertEmail: '',
    },
  });

  useEffect(() => {
    if (!settings) return;
    reset({
      appName: settings.appName || '',
      tagline: settings.tagline || '',
      logoUrl: settings.logoUrl || '',
      faviconUrl: settings.faviconUrl || '',
      supportEmail: settings.supportEmail || '',
      poweredByText: settings.poweredByText || '',
      alertEmail: settings.alertEmail || '',
    });
  }, [settings, reset]);

  const mutation = useMutation({
    mutationFn: (values: PlatformSettingsFormValues) =>
      tenantService.platform.updateSettings({
        appName: values.appName.trim(),
        tagline: values.tagline.trim() || null,
        logoUrl: values.logoUrl.trim() || null,
        faviconUrl: values.faviconUrl.trim() || null,
        supportEmail: values.supportEmail.trim() || null,
        poweredByText: values.poweredByText.trim() || null,
        alertEmail: values.alertEmail.trim() || null,
      }),
    onSuccess: () => {
      toast.success('Platform branding updated live');
      qc.invalidateQueries({ queryKey: ['platform-settings'] });
      qc.invalidateQueries({ queryKey: ['public-platform-branding'] });
    },
  });

  const previewName = watch('appName') || 'KitFlow';
  const previewTagline = watch('tagline') || 'Admin Portal';
  const previewLogoUrl = watch('logoUrl');
  const previewPoweredBy = watch('poweredByText') || previewName;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-indigo-600" />
          Platform Settings
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Rename your SaaS platform and update global branding live — no code change or restart needed.
          Individual school storefronts keep their own white-label branding.
        </p>
      </div>

      {/* Live Preview */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <PlatformLogo
            name={previewName}
            logoUrl={previewLogoUrl}
            imageClassName="h-14 w-14 rounded-2xl object-contain border border-gray-100 bg-gray-50 p-1"
            fallbackClassName="h-14 w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-100 text-xl font-bold italic"
          />
          <div>
            <p className="text-xl font-black text-gray-900">{previewName}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{previewTagline}</p>
          </div>
        </div>
        <div className="text-xs text-gray-500 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
          Footer preview: Powered by <span className="font-bold text-blue-600">{previewPoweredBy}</span>
        </div>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Application Name"
            placeholder="e.g. KitFlow"
            error={errors.appName?.message}
            {...register('appName')}
          />
          <Input
            label="Powered By Text (footer attribution)"
            placeholder="Defaults to Application Name"
            error={errors.poweredByText?.message}
            {...register('poweredByText')}
          />
          <div className="sm:col-span-2">
            <Input
              label="Tagline (optional)"
              placeholder="School Kit Distribution Platform"
              error={errors.tagline?.message}
              {...register('tagline')}
            />
          </div>
          <Input
            label="Logo URL (https://..., optional)"
            placeholder="https://cdn.example.com/logo.png"
            error={errors.logoUrl?.message}
            {...register('logoUrl')}
          />
          <Input
            label="Favicon URL (https://..., optional)"
            placeholder="https://cdn.example.com/favicon.png"
            error={errors.faviconUrl?.message}
            {...register('faviconUrl')}
          />
          <Input
            label="Support Email (public, optional)"
            type="email"
            placeholder="support@kitflow.in"
            error={errors.supportEmail?.message}
            {...register('supportEmail')}
          />
          <Input
            label="Platform Ops Alert Email (private, optional)"
            type="email"
            placeholder="ops@kitflow.in"
            error={errors.alertEmail?.message}
            {...register('alertEmail')}
          />
        </div>

        <p className="text-xs text-gray-500">
          Security identifiers (JWT issuer/audience, refresh cookie name, storage keys) stay fixed internally so changing your application name never logs users out.
        </p>

        <div className="flex justify-end pt-4 border-t border-gray-100">
          <Button type="submit" isLoading={mutation.isPending} className="gap-2">
            <Save className="h-4 w-4" />
            Save Platform Branding
          </Button>
        </div>
      </form>
    </div>
  );
}
