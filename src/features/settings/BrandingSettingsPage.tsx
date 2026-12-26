import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Palette, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { tenantService } from '../../services/tenantService';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export default function BrandingSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['branding-settings'],
    queryFn: () => tenantService.getBrandingSettings(),
  });

  const [storefrontTitle, setStorefrontTitle] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#0F172A');
  const [secondaryColor, setSecondaryColor] = useState('#4F46E5');
  const [accentColor, setAccentColor] = useState('#10B981');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [footerText, setFooterText] = useState('');
  const [invoiceFooterNote, setInvoiceFooterNote] = useState('');

  useEffect(() => {
    if (!data) return;
    setStorefrontTitle(data.storefrontTitle || '');
    setLogoUrl(data.logoUrl || '');
    setFaviconUrl(data.faviconUrl || '');
    setPrimaryColor(data.primaryColor || '#0F172A');
    setSecondaryColor(data.secondaryColor || '#4F46E5');
    setAccentColor(data.accentColor || '#10B981');
    setSupportEmail(data.supportEmail || '');
    setSupportPhone(data.supportPhone || '');
    setFooterText(data.footerText || '');
    setInvoiceFooterNote(data.invoiceFooterNote || '');
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      tenantService.updateBrandingSettings({
        storefrontTitle: storefrontTitle.trim(),
        logoUrl: logoUrl.trim() || null,
        faviconUrl: faviconUrl.trim() || null,
        primaryColor,
        secondaryColor,
        accentColor,
        supportEmail: supportEmail.trim() || null,
        supportPhone: supportPhone.trim() || null,
        footerText: footerText.trim() || null,
        invoiceFooterNote: invoiceFooterNote.trim() || null,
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
      onSubmit={(e) => {
        e.preventDefault();
        saveMutation.mutate();
      }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6 max-w-3xl"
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
          required
          value={storefrontTitle}
          onChange={(e) => setStorefrontTitle(e.target.value)}
        />
        <Input
          label="Support Email"
          type="email"
          value={supportEmail}
          onChange={(e) => setSupportEmail(e.target.value)}
        />
        <Input
          label="Logo URL"
          value={logoUrl}
          onChange={(e) => setLogoUrl(e.target.value)}
          placeholder="https://..."
        />
        <Input
          label="Favicon URL"
          value={faviconUrl}
          onChange={(e) => setFaviconUrl(e.target.value)}
          placeholder="https://..."
        />
        <Input
          label="Support Phone"
          value={supportPhone}
          onChange={(e) => setSupportPhone(e.target.value)}
        />
        <Input
          label="Footer Text"
          value={footerText}
          onChange={(e) => setFooterText(e.target.value)}
        />
      </div>

      <Input
        label="Invoice / Delivery Challan Footer Note"
        value={invoiceFooterNote}
        onChange={(e) => setInvoiceFooterNote(e.target.value)}
      />

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Primary</label>
          <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-10 w-full rounded-md border border-gray-300 cursor-pointer" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Secondary</label>
          <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="h-10 w-full rounded-md border border-gray-300 cursor-pointer" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Accent</label>
          <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-10 w-full rounded-md border border-gray-300 cursor-pointer" />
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
