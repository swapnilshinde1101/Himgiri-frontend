import { CheckCircle2, AlertCircle, Globe, Mail, CreditCard, MessageCircle, Palette } from 'lucide-react';
import type { PlatformTenantIntegrationHealth } from '../../../types';

interface Props {
  health: PlatformTenantIntegrationHealth;
}

export default function TenantHealthStrip({ health }: Props) {
  const pills = [
    {
      label: 'Branding',
      ok: health.brandingConfigured,
      detail: health.brandingConfigured ? 'Configured' : 'Missing email/title',
      icon: Palette,
    },
    {
      label: 'Payments',
      ok: health.paymentEnabled,
      detail: health.paymentEnabled ? health.paymentMode : 'Disabled',
      icon: CreditCard,
    },
    {
      label: 'Email SMTP',
      ok: health.emailConfigured,
      detail: health.emailConfigured ? 'Configured' : 'Not configured',
      icon: Mail,
    },
    {
      label: 'WhatsApp',
      ok: health.whatsAppEnabled,
      detail: health.whatsAppEnabled ? 'Enabled' : 'Off',
      icon: MessageCircle,
    },
    {
      label: 'Domain',
      ok: !health.customDomain || health.isCustomDomainVerified,
      detail: health.customDomain
        ? health.isCustomDomainVerified
          ? 'Verified'
          : 'Unverified'
        : 'Path slug',
      icon: Globe,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-black uppercase tracking-wider text-gray-500 mr-1">
          Integration Health
        </span>
        {pills.map(({ label, ok, detail, icon: Icon }) => (
          <div
            key={label}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
              ok
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                : 'bg-amber-50/70 border-amber-200 text-amber-800'
            }`}
          >
            <Icon className="h-3.5 w-3.5 opacity-80" />
            <span>{label}:</span>
            <span className="font-bold">{detail}</span>
            {ok ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
