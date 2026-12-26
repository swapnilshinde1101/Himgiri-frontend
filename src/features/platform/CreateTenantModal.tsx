import React, { useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import type { PaymentMode } from '../../types';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';

interface CreateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export default function CreateTenantModal({ isOpen, onClose, onCreated }: CreateTenantModalProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [invoicePrefix, setInvoicePrefix] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('PlatformManaged');
  const [primaryColor, setPrimaryColor] = useState('#0F172A');
  const [secondaryColor, setSecondaryColor] = useState('#4F46E5');
  const [reuseExistingAdminUser, setReuseExistingAdminUser] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slug) {
      setSlug(
        value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 40)
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await tenantService.platform.createTenant({
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        adminName: adminName.trim(),
        adminEmail: adminEmail.trim(),
        adminPassword: reuseExistingAdminUser ? undefined : adminPassword.trim(),
        invoicePrefix: invoicePrefix.trim() || undefined,
        customDomain: customDomain.trim() || undefined,
        paymentMode,
        primaryColor,
        secondaryColor,
        reuseExistingAdminUser,
      });
      toast.success('Organization onboarded successfully');
      setName('');
      setSlug('');
      setAdminName('');
      setAdminEmail('');
      setAdminPassword('');
      setInvoicePrefix('');
      setCustomDomain('');
      setReuseExistingAdminUser(false);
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Organization / School Name"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. St. Xavier School"
            />
            <Input
              label="URL Slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="st-xavier"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Initial Admin Name"
              required
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              placeholder="Principal Name"
            />
            <Input
              label="Initial Admin Email"
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="admin@school.edu"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={reuseExistingAdminUser}
              onChange={(e) => setReuseExistingAdminUser(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Attach an existing admin user account (multi-organization operator)
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!reuseExistingAdminUser && (
              <Input
                label="Initial Password (min 8 chars)"
                type="password"
                required
                minLength={8}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
              />
            )}
            <Input
              label="Invoice Prefix"
              value={invoicePrefix}
              onChange={(e) => setInvoicePrefix(e.target.value.toUpperCase())}
              placeholder="SXV"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Custom Domain (optional)"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="store.school.edu"
            />
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PlatformManaged">Platform Managed</option>
                <option value="TenantOwnGateway">Tenant Own Gateway</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Primary Color</label>
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="h-10 w-full rounded-md border border-gray-300 cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Secondary Color</label>
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="h-10 w-full rounded-md border border-gray-300 cursor-pointer"
              />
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
