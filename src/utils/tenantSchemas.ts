import { z } from 'zod';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function optionalHttpUrl(maxLen: number, label: string) {
  return z
    .string()
    .trim()
    .max(maxLen, `${label} must be at most ${maxLen} characters`)
    .refine(
      (val) => {
        if (!val) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
          return false;
        }
      },
      `${label} must be a valid http:// or https:// URL`
    );
}

const optionalEmail = z
  .string()
  .trim()
  .refine((val) => !val || z.string().email().safeParse(val).success, 'Enter a valid email address');

const optionalPositiveIntString = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      const n = Number(val);
      return Number.isInteger(n) && n > 0;
    },
    'Must be a positive whole number'
  );

function intStringInRange(min: number, max: number) {
  return z
    .string()
    .trim()
    .refine((val) => {
      if (!val) return false;
      const n = Number(val);
      return Number.isInteger(n) && n >= min && n <= max;
    }, `Must be a whole number between ${min} and ${max}`);
}

export const brandingSettingsSchema = z.object({
  storefrontTitle: z.string().trim().min(1, 'Storefront title is required').max(150, 'Max 150 characters'),
  supportEmail: optionalEmail,
  logoUrl: optionalHttpUrl(500, 'Logo URL'),
  faviconUrl: optionalHttpUrl(500, 'Favicon URL'),
  supportPhone: z.string().trim().max(30, 'Max 30 characters'),
  footerText: z.string().trim().max(500, 'Max 500 characters'),
  invoiceFooterNote: z.string().trim().max(500, 'Max 500 characters'),
  primaryColor: z.string().regex(HEX_COLOR_RE, 'Use a 6-digit hex color (e.g. #0F172A)'),
  secondaryColor: z.string().regex(HEX_COLOR_RE, 'Use a 6-digit hex color (e.g. #4F46E5)'),
  accentColor: z.string().regex(HEX_COLOR_RE, 'Use a 6-digit hex color (e.g. #10B981)'),
});

export type BrandingSettingsFormValues = z.infer<typeof brandingSettingsSchema>;

export const paymentSettingsSchema = z.object({
  paymentMode: z.enum(['PlatformManaged', 'TenantOwnGateway']),
  provider: z.string().trim().min(1, 'Provider is required').max(50, 'Max 50 characters'),
  baseUrl: optionalHttpUrl(255, 'Gateway base URL'),
  subMerchantId: z.string().trim().max(100, 'Max 100 characters'),
  apiKey: z.string().trim(),
  webhookSecret: z.string().trim(),
  isEnabled: z.boolean(),
  isLiveMode: z.boolean(),
});

export type PaymentSettingsFormValues = z.infer<typeof paymentSettingsSchema>;

export const whatsappSettingsSchema = z.object({
  provider: z.string().trim().min(1, 'Provider is required').max(50, 'Max 50 characters'),
  senderName: z.string().trim().max(100, 'Max 100 characters'),
  apiUrl: optionalHttpUrl(255, 'API endpoint URL'),
  phoneNumberId: z.string().trim().max(100, 'Max 100 characters'),
  apiKey: z.string().trim(),
  isEnabled: z.boolean(),
});

export type WhatsAppSettingsFormValues = z.infer<typeof whatsappSettingsSchema>;

export const createTenantSchema = z
  .object({
    name: z.string().trim().min(1, 'Organization name is required').max(150, 'Max 150 characters'),
    slug: z
      .string()
      .trim()
      .min(1, 'URL slug is required')
      .max(63, 'Max 63 characters')
      .regex(SLUG_RE, 'Use lowercase letters, numbers, and hyphens (cannot start/end with hyphen)'),
    adminName: z.string().trim().min(1, 'Admin name is required').max(150, 'Max 150 characters'),
    adminEmail: z.string().trim().min(1, 'Admin email is required').email('Enter a valid email address').max(200, 'Max 200 characters'),
    adminPassword: z.string(),
    invoicePrefix: z.string().trim().max(20, 'Max 20 characters'),
    customDomain: z.string().trim().max(255, 'Max 255 characters'),
    planTier: z.string().trim().min(1, 'Plan tier is required').max(50, 'Max 50 characters'),
    trialEndsAt: z.string(),
    maxOrdersPerMonth: optionalPositiveIntString,
    maxStaffUsers: optionalPositiveIntString,
    quotaHardStopEnabled: z.boolean(),
    quotaGracePercent: intStringInRange(0, 100),
    trialGraceDays: intStringInRange(0, 30),
    paymentMode: z.enum(['PlatformManaged', 'TenantOwnGateway']),
    primaryColor: z.string().regex(HEX_COLOR_RE, 'Use a 6-digit hex color'),
    secondaryColor: z.string().regex(HEX_COLOR_RE, 'Use a 6-digit hex color'),
    reuseExistingAdminUser: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.reuseExistingAdminUser && data.adminPassword.trim().length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Initial admin password must be at least 8 characters',
        path: ['adminPassword'],
      });
    }
  });

export type CreateTenantFormValues = z.infer<typeof createTenantSchema>;

export const updateTenantSchema = z.object({
  name: z.string().trim().min(1, 'Organization name is required').max(150, 'Max 150 characters'),
  customDomain: z.string().trim().max(255, 'Max 255 characters'),
  planTier: z.string().trim().min(1, 'Plan tier is required').max(50, 'Max 50 characters'),
  trialEndsAt: z.string(),
  maxOrdersPerMonth: optionalPositiveIntString,
  maxStaffUsers: optionalPositiveIntString,
  quotaHardStopEnabled: z.boolean(),
  quotaGracePercent: intStringInRange(0, 100),
  trialGraceDays: intStringInRange(0, 30),
  reason: z.string().trim().max(500, 'Max 500 characters'),
});

export type UpdateTenantFormValues = z.infer<typeof updateTenantSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128, 'Max 128 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword === data.currentPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'New password must be different from your current password',
        path: ['newPassword'],
      });
    }
    if (data.confirmPassword !== data.newPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const platformSettingsSchema = z.object({
  appName: z.string().trim().min(1, 'Application name is required').max(100, 'Max 100 characters'),
  tagline: z.string().trim().max(200, 'Max 200 characters'),
  logoUrl: optionalHttpUrl(500, 'Logo URL'),
  faviconUrl: optionalHttpUrl(500, 'Favicon URL'),
  supportEmail: optionalEmail,
  poweredByText: z.string().trim().max(100, 'Max 100 characters'),
  alertEmail: optionalEmail,
});

export type PlatformSettingsFormValues = z.infer<typeof platformSettingsSchema>;
