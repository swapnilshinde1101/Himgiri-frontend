// ── Enums ──
export type AdminRole = 'SuperAdmin' | 'InventoryManager' | 'OrderManager';
export type StorageStatus = 'InStock' | 'PreOrder';
export type OrderStatus = 'Pending' | 'Confirmed' | 'Packed' | 'Dispatched' | 'Delivered' | 'Refunded' | 'StockOut';
export type PaymentStatus = 'Pending' | 'Success' | 'Failed';
export type ItemCategory = 'Textbook' | 'Stationery' | 'Bag' | 'Journal' | 'DeliveryFee';

export type PermissionCode =
  | 'catalog:view'
  | 'catalog:manage'
  | 'catalog:edit_pricing'
  | 'stock:view'
  | 'stock:inward'
  | 'stock:adjust'
  | 'orders:view'
  | 'orders:fulfill'
  | 'orders:notes'
  | 'orders:refund'
  | 'orders:export'
  | 'reports:accounts'
  | 'reports:inventory'
  | 'reports:staff_audit'
  | 'settings:view'
  | 'settings:manage'
  | 'staff:manage';

// ── Multi-Tenant SaaS Enums & Models ──
export type OrganizationStatus = 'Trial' | 'Active' | 'Suspended';
export type PaymentMode = 'PlatformManaged' | 'TenantOwnGateway';

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  role: AdminRole;
  isPrimaryAdmin: boolean;
  status: OrganizationStatus;
}

export interface PublicTenantBranding {
  storefrontTitle: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  supportEmail?: string | null;
  supportPhone?: string | null;
  footerText?: string | null;
}

export interface PublicTenantInfo {
  id: string;
  name: string;
  slug: string;
  status: OrganizationStatus;
  branding: PublicTenantBranding;
}

export interface BrandingSettings extends PublicTenantBranding {
  invoiceFooterNote?: string | null;
}

export interface PaymentSettings {
  paymentMode: PaymentMode;
  provider: string;
  baseUrl?: string | null;
  subMerchantId?: string | null;
  isEnabled: boolean;
  isLiveMode: boolean;
  hasApiKey: boolean;
  hasWebhookSecret: boolean;
  webhookUrl: string;
}

export interface UpdatePaymentSettingsRequest {
  paymentMode: PaymentMode;
  provider: string;
  baseUrl?: string;
  apiKey?: string;
  webhookSecret?: string;
  subMerchantId?: string;
  isEnabled: boolean;
  isLiveMode: boolean;
}

export interface WhatsAppSettings {
  provider: string;
  apiUrl?: string | null;
  phoneNumberId?: string | null;
  senderName?: string | null;
  isEnabled: boolean;
  hasApiKey: boolean;
}

export interface UpdateWhatsAppSettingsRequest {
  provider: string;
  apiUrl?: string;
  apiKey?: string;
  phoneNumberId?: string;
  senderName?: string;
  isEnabled: boolean;
}

export interface PlatformTenantSummary {
  id: string;
  name: string;
  slug: string;
  customDomain?: string | null;
  isCustomDomainVerified: boolean;
  status: OrganizationStatus;
  planTier: string;
  trialEndsAt?: string | null;
  maxOrdersPerMonth?: number | null;
  maxStaffUsers?: number | null;
  isActive: boolean;
  staffCount: number;
  orderCount: number;
  createdAt: string;
  ordersThisMonth?: number;
  isTrialExpired?: boolean;
  quotaHardStopEnabled?: boolean;
  quotaGracePercent?: number;
  trialGraceDays?: number;
  isInTrialGracePeriod?: boolean;
  isInOrderGracePeriod?: boolean;
  isOrderQuotaExceeded?: boolean;
}

export interface TenantSubscriptionAuditLog {
  id: string;
  organizationId: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
  action: string;
  fieldName: string;
  oldValue?: string | null;
  newValue?: string | null;
  reason?: string | null;
  createdAt: string;
}

export interface TenantUsage {
  planTier: string;
  status: OrganizationStatus;
  trialEndsAt?: string | null;
  isTrialExpired: boolean;
  trialDaysRemaining?: number | null;
  ordersThisMonth: number;
  maxOrdersPerMonth?: number | null;
  activeStaffCount: number;
  maxStaffUsers?: number | null;
  quotaHardStopEnabled?: boolean;
  quotaGracePercent?: number;
  trialGraceDays?: number;
  trialGraceEndsAt?: string | null;
  isInTrialGracePeriod?: boolean;
  isTrialHardBlocked?: boolean;
  effectiveOrderLimit?: number | null;
  isInOrderGracePeriod?: boolean;
  isOrderQuotaExceeded?: boolean;
  isOrderHardBlocked?: boolean;
}

export interface PlatformTrialAlert {
  id: string;
  name: string;
  slug: string;
  planTier: string;
  trialEndsAt: string;
  daysRemaining: number;
  isExpired: boolean;
}

export interface PlatformQuotaAlert {
  id: string;
  name: string;
  slug: string;
  planTier: string;
  ordersThisMonth: number;
  maxOrdersPerMonth?: number | null;
  orderUsagePercent?: number | null;
  activeStaffCount: number;
  maxStaffUsers?: number | null;
  staffUsagePercent?: number | null;
}

export interface PlatformTopTenant {
  id: string;
  name: string;
  slug: string;
  status: OrganizationStatus;
  planTier: string;
  ordersThisMonth: number;
  gmvThisMonth: number;
  activeStaffCount: number;
}

export interface PlatformRecentTenant {
  id: string;
  name: string;
  slug: string;
  status: OrganizationStatus;
  planTier: string;
  createdAt: string;
}

export interface PlatformDashboard {
  totalOrganizations: number;
  activeOrganizations: number;
  trialOrganizations: number;
  suspendedOrganizations: number;
  expiredTrialOrganizations: number;
  totalActiveStaff: number;
  ordersThisMonth: number;
  ordersLastMonth: number;
  gmvThisMonth: number;
  gmvLastMonth: number;
  expiringTrials: PlatformTrialAlert[];
  nearQuotaTenants: PlatformQuotaAlert[];
  topTenantsThisMonth: PlatformTopTenant[];
  recentOrganizations: PlatformRecentTenant[];
}

export interface PlatformTenantDetail extends PlatformTenantSummary {
  branding?: BrandingSettings | null;
  paymentMode: PaymentMode;
  paymentEnabled: boolean;
}

export interface CreateTenantRequest {
  name: string;
  slug: string;
  adminName: string;
  adminEmail: string;
  adminPassword?: string;
  invoicePrefix?: string;
  planTier?: string;
  customDomain?: string;
  supportEmail?: string;
  supportPhone?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  paymentMode?: PaymentMode;
  maxOrdersPerMonth?: number | null;
  maxStaffUsers?: number | null;
  trialEndsAt?: string | null;
  quotaHardStopEnabled?: boolean;
  quotaGracePercent?: number;
  trialGraceDays?: number;
  reuseExistingAdminUser?: boolean;
}

export interface UpdateTenantRequest {
  name: string;
  customDomain?: string | null;
  planTier: string;
  trialEndsAt?: string | null;
  maxOrdersPerMonth?: number | null;
  maxStaffUsers?: number | null;
  quotaHardStopEnabled?: boolean;
  quotaGracePercent?: number;
  trialGraceDays?: number;
  reason?: string | null;
}

export interface PublicPlatformBranding {
  appName: string;
  tagline?: string | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  supportEmail?: string | null;
  poweredByText?: string | null;
}

export interface PlatformSettings extends PublicPlatformBranding {
  alertEmail?: string | null;
  updatedAt?: string | null;
}

export interface UpdatePlatformSettingsRequest {
  appName: string;
  tagline?: string | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  supportEmail?: string | null;
  poweredByText?: string | null;
  alertEmail?: string | null;
}

export interface PagedPlatformResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface PlatformTenantIntegrationHealth {
  brandingConfigured: boolean;
  paymentEnabled: boolean;
  paymentMode: PaymentMode;
  emailConfigured: boolean;
  whatsAppEnabled: boolean;
  customDomain?: string | null;
  isCustomDomainVerified: boolean;
}

export interface PlatformTenantStaff {
  userId: string;
  name: string;
  email: string;
  role: AdminRole;
  isPrimaryAdmin: boolean;
  isMembershipActive: boolean;
  isUserActive: boolean;
  isPlatformSuperAdmin: boolean;
  isLockedOut: boolean;
  lockoutEnd?: string | null;
  lastLoginAt?: string | null;
  membershipCount: number;
}

export interface PlatformApiErrorLog {
  id: string;
  organizationId?: string | null;
  organizationName?: string | null;
  requestType: string;
  url: string;
  queryParams?: string | null;
  payload?: string | null;
  response?: string | null;
  responseCode: number;
  userEmail?: string | null;
  exceptionMessage?: string | null;
  stackTrace?: string | null;
  ipAddress?: string | null;
  createdAt: string;
}

export interface PlatformAuditLogItem {
  id: string;
  organizationId: string;
  organizationName?: string | null;
  organizationSlug?: string | null;
  actorUserId?: string | null;
  actorEmail?: string | null;
  action: string;
  fieldName: string;
  oldValue?: string | null;
  newValue?: string | null;
  reason?: string | null;
  createdAt: string;
}

export interface PlatformOperator {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  isLockedOut: boolean;
  lockoutEnd?: string | null;
  lastLoginAt?: string | null;
  organizationCount: number;
  createdAt: string;
}

export interface CreatePlatformOperatorRequest {
  name: string;
  email: string;
  password: string;
}

// ── Auth ──
export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  token: string;
  refreshToken?: string;
  name: string;
  email: string;
  role: AdminRole;
  expiresAt: string;
  permissions?: string[];
  activeOrganizationId?: string;
  activeOrganizationSlug?: string;
  activeOrganizationName?: string;
  isPlatformSuperAdmin?: boolean;
  organizations?: OrganizationSummary[];
  isImpersonated?: boolean;
}

// ── Items ──
export interface Item {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  price: number;
  purchasePrice?: number;
  mrp: number;
  categoryName: string;
  categoryId: string;
  gradeNames: string;
  gradeIds: string[];
  stockQty: number;
  targetQty: number;
  unit: string;
  storageStatus: StorageStatus;
  isActive: boolean;
  isStockInitialized: boolean;
  createdAt: string;
  completedAt?: string;
  gstRateId?: string | null;
  lowStockThreshold?: number | null;
  resolvedThreshold?: number;
}

export interface CreateItemRequest {
  name: string;
  description: string;
  imageUrl?: string;
  price: number;
  purchasePrice?: number;
  mrp: number;
  categoryId: string;
  gradeIds: string[];
  stockQty: number;
  targetQty: number;
  unit: string;
  storageStatus: StorageStatus;
  isActive: boolean;
  isStockInitialized: boolean;
  gstRateId?: string | null;
  lowStockThreshold?: number | null;
}

export interface CompletedStats {
  totalCompletedCount: number;
  totalPurchaseValue: number;
  totalRetailValue: number;
  mostCompletedCategory: string;
}

export interface DashboardStats {
  totalItems: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalOrders: number;
  revenueToday: number;
  pendingOrders: number;
}

// ── Cart (frontend only) ──
export interface CartItem {
  item: Item;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  grade: number | null;
  includeDelivery: boolean;
}

// ── Orders ──
export interface CreateOrderRequest {
  customerName: string;
  email: string;
  mobile: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pincode: string;
  grade: number;
  items: { itemId: string; quantity: number; isKitItem: boolean }[];
}

export interface OrderSummary {
  id: string;
  invoiceNumber: string;
  customerName: string;
  mobile: string;
  grandTotal: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface OrderDetail extends OrderSummary {
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pincode: string;
  grade: number;
  subTotal: number;
  totalGst: number;
  deliveryFee: number;
  deliveryGst: number;
  adminNotes?: string;
  items: OrderItemDto[];
}

export interface OrderItemDto {
  itemName: string;
  hsnCode: string;
  quantity: number;
  unitPrice: number;
  gstPercent: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  lineTotal: number;
}

// ── API ──
export interface BaseRequest {
  pageNumber: number;
  pageSize: number;
  searchTerm?: string;
  sortColumn?: string;
  sortDirection?: 'ASC' | 'DESC';
  onlyInitializedStock?: boolean;
  categoryId?: string;
  gradeId?: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
  stockStatus?: string;
  isCompleted?: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  statusCode: number;
  appError?: string;
  meta?: Meta;
}

export interface Meta {
  totalPages: number;
  pageSize: number;
  currentPage: number;
  totalRecords: number;
}

export interface StockLog {
  id: string;
  itemId: string;
  itemName: string;
  oldQty: number;
  newQty: number;
  changedBy: string;
  reason: string;
  createdAt: string;
}

export interface BulkInwardRequest {
  items: BulkInwardItem[];
  reason: string;
}

export interface BulkInwardItem {
  itemId: string;
  quantityToAdd: number;
}

// ── School Kits ──
export interface SchoolKitItem {
  itemId: string;
  itemName: string;
  price: number;
  mrp: number;
  quantity: number;
  categoryName: string;
  unit: string;
  imageUrl?: string;
  storageStatus: StorageStatus;
}

export interface SchoolKit {
  id: string;
  name: string;
  description?: string;
  gradeId: string;
  gradeName: string;
  isActive: boolean;
  items: SchoolKitItem[];
  createdAt: string;
}

export interface CreateSchoolKitRequest {
  name: string;
  description?: string;
  gradeId: string;
  isActive: boolean;
  items: { itemId: string; quantity: number }[];
}

// ── Master Data DTOs ──
export interface GradeDto {
  id: string;
  name: string;
  shortName: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
}

export interface CategoryDto {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  displayOrder: number;
  parentCategoryId?: string;
  parentCategoryName?: string;
  hsnCode: string;
  gstPercent: number;
  cgstPercent: number;
  sgstPercent: number;
  isTaxable: boolean;
  defaultGstRateId?: string;
}

export interface GstRateDto {
  id: string;
  name: string;
  hsnCode: string;
  description: string;
  rate: number;
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
}

export interface StateDto {
  id: string;
  stateCode: string;
  stateName: string;
  gstStateCode: string;
  isUnionTerritory: boolean;
  isActive: boolean;
}


