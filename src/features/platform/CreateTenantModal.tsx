import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import {
  createTenantSchema,
  type CreateTenantFormValues,
} from '../../utils/tenantSchemas';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';

interface CreateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const DEFAULT_VALUES: CreateTenantFormValues = {
  name: '',
  slug: '',
  adminName: '',
  adminEmail: '',
  adminPassword: '',
  invoicePrefix: '',
  customDomain: '',
  planTier: 'Standard',
  trialEndsAt: '',
  maxOrdersPerMonth: '',
  maxStaffUsers: '',
  quotaHardStopEnabled: false,
  quotaGracePercent: '0',
  trialGraceDays: '3',
  paymentMode: 'PlatformManaged',
  primaryColor: '#0F172A',
  secondaryColor: '#4F46E5',
  reuseExistingAdminUser: false,
};

export default function CreateTenantModal({ isOpen, onClose, onCreated }: CreateTenantModalProps) {
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateTenantFormValues>({
    resolver: zodResolver(createTenantSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const reuseExistingAdminUser = watch('reuseExistingAdminUser');
  const planTier = watch('planTier');

  if (!isOpen) return null;

  const onSubmit = async (values: CreateTenantFormValues) => {
    setSaving(true);
    try {
      await tenantService.platform.createTenant({
        name: values.name.trim(),
        slug: values.slug.trim().toLowerCase(),
        adminName: values.adminName.trim(),
        adminEmail: values.adminEmail.trim(),
        adminPassword: values.reuseExistingAdminUser ? undefined : values.adminPassword.trim(),
        invoicePrefix: values.invoicePrefix.trim() || undefined,
        customDomain: values.customDomain.trim() || undefined,
        planTier: values.planTier.trim() || 'Standard',
        trialEndsAt: values.trialEndsAt
          ? new Date(`${values.trialEndsAt}T23:59:59+05:30`).toISOString()
          : undefined,
        maxOrdersPerMonth: values.maxOrdersPerMonth.trim() ? Number(values.maxOrdersPerMonth) : undefined,
        maxStaffUsers: values.maxStaffUsers.trim() ? Number(values.maxStaffUsers) : undefined,
        quotaHardStopEnabled: values.quotaHardStopEnabled,
        quotaGracePercent: Number(values.quotaGracePercent),
        trialGraceDays: Number(values.trialGraceDays),
        paymentMode: values.paymentMode,
        primaryColor: values.primaryColor,
        secondaryColor: values.secondaryColor,
        reuseExistingAdminUser: values.reuseExistingAdminUser,
      });
      toast.success('Organization onboarded successfully');
      reset(DEFAULT_VALUES);
      onCreated();
    } catch {
      // Handled by api.ts interceptor
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="text-lg font-black text-gray-900">Onboard New Organization</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-500">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Organization / School Name"
              placeholder="e.g. St. Xavier School"
              error={errors.name?.message}
              {...register('name', {
                onChange: (e) => {
                  if (!getValues('slug')) {
                    const nextSlug = String(e.target.value)
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-+|-+$/g, '')
                      .slice(0, 40);
                    setValue('slug', nextSlug, { shouldValidate: true });
                  }
                },
              })}
            />
            <Input
              label="URL Slug"
              placeholder="st-xavier"
              error={errors.slug?.message}
              {...register('slug', {
                onChange: (e) => {
                  setValue(
                    'slug',
                    String(e.target.value).toLowerCase().replace(/[^a-z0-9-]/g, ''),
                    { shouldValidate: true }
                  );
                },
              })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Initial Admin Name"
              placeholder="Principal Name"
              error={errors.adminName?.message}
              {...register('adminName')}
            />
            <Input
              label="Initial Admin Email"
              type="email"
              placeholder="admin@school.edu"
              error={errors.adminEmail?.message}
              {...register('adminEmail')}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
            <input type="checkbox" {...register('reuseExistingAdminUser')} className="h-4 w-4 rounded" />
            Attach an existing admin user account (multi-organization operator)
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!reuseExistingAdminUser && (
              <Input
                label="Initial Password (min 8 chars)"
                type="password"
                placeholder="••••••••"
                error={errors.adminPassword?.message}
                {...register('adminPassword')}
              />
            )}
            <Input
              label="Invoice Prefix"
              placeholder="SXV"
              error={errors.invoicePrefix?.message}
              {...register('invoicePrefix', {
                onChange: (e) => {
                  setValue('invoicePrefix', String(e.target.value).toUpperCase());
                },
              })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Custom Domain (optional)"
              placeholder="store.school.edu"
              error={errors.customDomain?.message}
              {...register('customDomain')}
            />
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Payment Mode</label>
              <select
                {...register('paymentMode')}
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PlatformManaged">Platform Managed</option>
                <option value="TenantOwnGateway">Tenant Own Gateway</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Plan Tier</label>
              <select
                {...register('planTier')}
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Standard">Standard</option>
                <option value="Trial">Trial (starts in Trial status)</option>
                <option value="Pro">Pro</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>
            {planTier === 'Trial' && (
              <Input
                label="Trial Ends At (blank = +14 days IST)"
                type="date"
                error={errors.trialEndsAt?.message}
                {...register('trialEndsAt')}
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Max Orders / Month (blank = unlimited)"
              type="number"
              min={1}
              error={errors.maxOrdersPerMonth?.message}
              {...register('maxOrdersPerMonth')}
            />
            <Input
              label="Max Staff Users (blank = unlimited)"
              type="number"
              min={1}
              error={errors.maxStaffUsers?.message}
              {...register('maxStaffUsers')}
            />
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 space-y-3">
            <label className="flex items-start gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
              <input type="checkbox" {...register('quotaHardStopEnabled')} className="h-4 w-4 mt-0.5 rounded" />
              <span>
                Hard-block orders past monthly quota
                <span className="block font-normal text-gray-500">
                  Off by default (soft warning) so seasonal school-kit rushes are never blocked unexpectedly.
                </span>
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Quota Grace % (0–100)"
                type="number"
                min={0}
                max={100}
                error={errors.quotaGracePercent?.message}
                {...register('quotaGracePercent')}
              />
              <Input
                label="Trial Grace Days (0–30)"
                type="number"
                min={0}
                max={30}
                error={errors.trialGraceDays?.message}
                {...register('trialGraceDays')}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Primary Color</label>
              <input
                type="color"
                {...register('primaryColor')}
                className="h-10 w-full rounded-md border border-gray-300 cursor-pointer"
              />
              {errors.primaryColor && <p className="text-xs text-red-500">{errors.primaryColor.message}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Secondary Color</label>
              <input
                type="color"
                {...register('secondaryColor')}
                className="h-10 w-full rounded-md border border-gray-300 cursor-pointer"
              />
              {errors.secondaryColor && <p className="text-xs text-red-500">{errors.secondaryColor.message}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Create Organization
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
