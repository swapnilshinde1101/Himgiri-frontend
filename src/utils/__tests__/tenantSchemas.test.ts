import { describe, expect, it } from 'vitest';
import {
  brandingSettingsSchema,
  changePasswordSchema,
  createTenantSchema,
  paymentSettingsSchema,
  platformSettingsSchema,
  updateTenantSchema,
  whatsappSettingsSchema,
} from '../tenantSchemas';

describe('tenantSchemas', () => {
  it('rejects javascript: URLs and invalid hex colors in branding settings', () => {
    const result = brandingSettingsSchema.safeParse({
      storefrontTitle: 'St. Xavier',
      supportEmail: 'bad-email',
      logoUrl: 'javascript:alert(1)',
      faviconUrl: '',
      supportPhone: '',
      footerText: '',
      invoiceFooterNote: '',
      primaryColor: 'blue',
      secondaryColor: '#4F46E5',
      accentColor: '#10B981',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('supportEmail');
      expect(fields).toContain('logoUrl');
      expect(fields).toContain('primaryColor');
    }
  });

  it('accepts valid branding settings with blank optional fields', () => {
    const result = brandingSettingsSchema.safeParse({
      storefrontTitle: 'St. Xavier School',
      supportEmail: '',
      logoUrl: 'https://cdn.example.com/logo.png',
      faviconUrl: '',
      supportPhone: '+91-9999999999',
      footerText: 'Official Store',
      invoiceFooterNote: '',
      primaryColor: '#0F172A',
      secondaryColor: '#4F46E5',
      accentColor: '#10B981',
    });

    expect(result.success).toBe(true);
  });

  it('enforces password min length only when reuseExistingAdminUser is false', () => {
    const base = {
      name: 'Demo School',
      slug: 'demo-school',
      adminName: 'Admin',
      adminEmail: 'admin@demo.edu',
      adminPassword: 'short',
      invoicePrefix: 'DM',
      customDomain: '',
      planTier: 'Standard',
      trialEndsAt: '',
      maxOrdersPerMonth: '',
      maxStaffUsers: '',
      quotaHardStopEnabled: false,
      quotaGracePercent: '0',
      trialGraceDays: '3',
      paymentMode: 'PlatformManaged' as const,
      primaryColor: '#0F172A',
      secondaryColor: '#4F46E5',
    };

    expect(createTenantSchema.safeParse({ ...base, reuseExistingAdminUser: false }).success).toBe(false);
    expect(createTenantSchema.safeParse({ ...base, reuseExistingAdminUser: true, adminPassword: '' }).success).toBe(
      true
    );
  });

  it('rejects invalid tenant slugs', () => {
    const base = {
      name: 'Demo School',
      adminName: 'Admin',
      adminEmail: 'admin@demo.edu',
      adminPassword: 'StrongPassword1!',
      invoicePrefix: '',
      customDomain: '',
      planTier: 'Trial',
      trialEndsAt: '',
      maxOrdersPerMonth: '100',
      maxStaffUsers: '5',
      quotaHardStopEnabled: false,
      quotaGracePercent: '10',
      trialGraceDays: '3',
      paymentMode: 'PlatformManaged' as const,
      primaryColor: '#0F172A',
      secondaryColor: '#4F46E5',
      reuseExistingAdminUser: false,
    };

    expect(createTenantSchema.safeParse({ ...base, slug: '-leading-hyphen' }).success).toBe(false);
    expect(createTenantSchema.safeParse({ ...base, slug: 'UPPERCASE' }).success).toBe(false);
    expect(createTenantSchema.safeParse({ ...base, slug: 'valid-slug-1' }).success).toBe(true);
  });

  it('validates positive integer quotas and grace bounds in updateTenantSchema', () => {
    const base = {
      name: 'Demo School',
      customDomain: '',
      planTier: 'Pro',
      trialEndsAt: '',
      quotaHardStopEnabled: true,
      quotaGracePercent: '10',
      trialGraceDays: '3',
      reason: 'School rush buffer',
    };

    expect(updateTenantSchema.safeParse({ ...base, maxOrdersPerMonth: '', maxStaffUsers: '' }).success).toBe(true);
    expect(updateTenantSchema.safeParse({ ...base, maxOrdersPerMonth: '0', maxStaffUsers: '5' }).success).toBe(false);
    expect(updateTenantSchema.safeParse({ ...base, maxOrdersPerMonth: '2.5', maxStaffUsers: '5' }).success).toBe(false);
    expect(updateTenantSchema.safeParse({ ...base, maxOrdersPerMonth: '100', maxStaffUsers: '10' }).success).toBe(true);
    expect(updateTenantSchema.safeParse({ ...base, maxOrdersPerMonth: '100', maxStaffUsers: '10', quotaGracePercent: '101' }).success).toBe(false);
    expect(updateTenantSchema.safeParse({ ...base, maxOrdersPerMonth: '100', maxStaffUsers: '10', trialGraceDays: '31' }).success).toBe(false);
    expect(updateTenantSchema.safeParse({ ...base, maxOrdersPerMonth: '100', maxStaffUsers: '10', quotaGracePercent: '-1' }).success).toBe(false);
  });

  it('rejects invalid payment and WhatsApp URLs', () => {
    expect(
      paymentSettingsSchema.safeParse({
        paymentMode: 'TenantOwnGateway',
        provider: 'Jodo',
        baseUrl: 'ftp://bad.example.com',
        subMerchantId: '',
        apiKey: '',
        webhookSecret: '',
        isEnabled: true,
        isLiveMode: false,
      }).success
    ).toBe(false);

    expect(
      whatsappSettingsSchema.safeParse({
        provider: 'CloudApi',
        senderName: 'School',
        apiUrl: 'not-a-url',
        phoneNumberId: '',
        apiKey: '',
        isEnabled: true,
      }).success
    ).toBe(false);
  });

  it('validates changePasswordSchema rules (min length, difference, confirmation match)', () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'OldPassword1!',
        newPassword: 'OldPassword1!',
        confirmPassword: 'OldPassword1!',
      }).success
    ).toBe(false);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'OldPassword1!',
        newPassword: 'NewPassword1!',
        confirmPassword: 'MismatchPassword!',
      }).success
    ).toBe(false);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'OldPassword1!',
        newPassword: 'short',
        confirmPassword: 'short',
      }).success
    ).toBe(false);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'OldPassword1!',
        newPassword: 'NewPassword1!',
        confirmPassword: 'NewPassword1!',
      }).success
    ).toBe(true);
  });

  it('validates platformSettingsSchema (required appName, safe URLs, valid emails)', () => {
    expect(
      platformSettingsSchema.safeParse({
        appName: '',
        tagline: '',
        logoUrl: '',
        faviconUrl: '',
        supportEmail: '',
        poweredByText: '',
        alertEmail: '',
      }).success
    ).toBe(false);

    expect(
      platformSettingsSchema.safeParse({
        appName: 'KitFlow',
        tagline: 'School Kit Distribution Platform',
        logoUrl: 'javascript:alert(1)',
        faviconUrl: '',
        supportEmail: 'bad-email',
        poweredByText: 'KitFlow',
        alertEmail: '',
      }).success
    ).toBe(false);

    expect(
      platformSettingsSchema.safeParse({
        appName: 'MyNewBrand',
        tagline: 'Custom Tagline',
        logoUrl: 'https://cdn.example.com/logo.png',
        faviconUrl: 'https://cdn.example.com/favicon.png',
        supportEmail: 'support@example.com',
        poweredByText: 'MyNewBrand',
        alertEmail: 'ops@example.com',
      }).success
    ).toBe(true);
  });
});
