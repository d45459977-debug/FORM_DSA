// Form types for DigitalStudioAgency Brief Proyek Web

export type Language = 'ID' | 'EN' | 'Bilingual';
export type MainSegment = 'B2C' | 'B2B' | 'Pemerintah' | 'Komunitas';
export type DeviceType = 'Mobile' | 'Desktop' | 'Keduanya';
export type ContentStatus = 'siap' | 'perlu_ditulis' | 'campuran';
export type HostingPreference = 'klien' | 'dsa';
export type BudgetRange =
  | 'Web Statis: Rp 1.8–3.5 juta'
  | 'Landing Page: Rp 1.2–4 juta'
  | 'Web Dinamis: Rp 6–20 juta'
  | 'E-commerce: Rp 5–35 juta'
  | 'Sistem Internal: Rp 12–50 juta'
  | 'Portal/SaaS: Rp 20–100+ juta';

export type ServiceType =
  | 'web_statis'
  | 'landing_page'
  | 'web_dinamis'
  | 'ecommerce'
  | 'sistem_internal'
  | 'portal_saas';

export interface FormData {
  id?: string;
  createdAt?: string;
  updatedAt?: string;

  // A. Ringkasan Proyek
  projectName: string;
  websiteType: string;
  projectGoal: string;
  currentUrl?: string;
  references?: string[];

  // B. Profil Bisnis
  industry: string;
  businessDescription: string;
  uvp?: string;
  location?: string;
  language: Language;

  // C. Sasaran & KPI
  quantitativeGoals?: string[];
  kpiBaseline?: string;
  kpiTarget?: string;

  // D. Target Audiens
  mainSegment: MainSegment;
  persona?: string;
  dominantDevice: DeviceType;

  // E. Brand & Desain
  logoFile?: string; // base64
  brandGuideFile?: string; // base64
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  headingFont?: string;
  bodyFont?: string;
  uiStyle?: string;
  likedWebsites?: string;

  // F. Konten
  contentStatus: ContentStatus;
  contentLanguage: Language;
  pageOutline?: string;
  mediaLinks?: string;

  // G. Layanan yang Dipilih (conditional sections)
  selectedServices: ServiceType[];

  // H. Fitur Wajib (Checklist)
  requiredFeatures: string[];

  // I. Struktur Halaman
  mainMenu: string[];
  hasDetailPages?: boolean;

  // J. Integrasi
  domainStatus?: string;
  domainName?: string;
  emailService?: string;
  paymentGateway?: string;
  crmIntegration?: string;
  analyticsSetup?: string;

  // K. SEO & Growth
  keywords?: string;
  targetRegion?: string;
  schemaTypes?: string;

  // L. Legal & Kepatuhan
  privacyPolicy?: string;
  termsOfService?: string;
  compliance?: string[];

  // M. Teknis & Hosting
  hostingPreference: HostingPreference;
  performanceTarget?: string;
  technologyPreference?: string;

  // N. E-commerce (conditional)
  ecommerceData?: {
    catalogType: string;
    skuCount: number;
    paymentMethods: string[];
    shippingMethods: string[];
    shippingRule: string;
    stockManagement: string;
  };

  // O. Sistem Internal (conditional)
  internalSystemData?: {
    systemType: string;
    businessProcess: string;
    userRoles: string;
    internalIntegration: string;
    reportTypes: string[];
  };

  // P. Portal/SaaS (conditional)
  saasData?: {
    businessModel: string;
    tiers: string;
    billingCycle: string;
    multiTenant: boolean;
    kpiProducts: string;
  };

  // Q. Akses & Kredensial
  picName: string;
  picEmail: string;
  picPhone: string;

  // R. Timeline & Anggaran
  targetGoLive: string;
  importantDeadlines?: string;
  budgetRange: BudgetRange;

  // S. Stakeholder & Komunikasi
  decisionMaker: string;
  updateFrequency: string;
  communicationChannel: string;

  // T. Pemeliharaan & SLA
  maintenancePlan: string;
  responseTime: string;

  // U. Analitik & QA
  goalTracking?: string;
  uatScenarios?: string;
  handoverPlan?: string;

  // V. Dokumen & Persetujuan
  uploadedDocuments?: string[];
  scopeApproval: boolean;
  approvalDate?: string;
}

export const SERVICE_TYPES: Record<string, ServiceType> = {
  WEB_STATIS: 'web_statis',
  LANDING_PAGE: 'landing_page',
  WEB_DINAMIS: 'web_dinamis',
  ECOMMERCE: 'ecommerce',
  SISTEM_INTERNAL: 'sistem_internal',
  PORTAL_SAAS: 'portal_saas',
} as const;

export const INITIAL_FORM_DATA: FormData = {
  projectName: '',
  websiteType: '',
  projectGoal: '',
  industry: '',
  businessDescription: '',
  language: 'ID',
  mainSegment: 'B2C',
  dominantDevice: 'Mobile',
  contentStatus: 'siap',
  contentLanguage: 'ID',
  selectedServices: [],
  requiredFeatures: [],
  mainMenu: ['Beranda', 'Layanan', 'Portfolio', 'Tentang', 'Kontak'],
  hostingPreference: 'klien',
  picName: '',
  picEmail: '',
  picPhone: '',
  targetGoLive: '',
  budgetRange: 'Landing Page: Rp 1.2–4 juta',
  decisionMaker: '',
  updateFrequency: 'mingguan',
  communicationChannel: 'WA',
  maintenancePlan: 'bulanan',
  responseTime: 'normal',
  scopeApproval: false,
  // Default values for brand colors & fonts
  primaryColor: '#3B82F6',
  secondaryColor: '#6B7280',
  accentColor: '#F59E0B',
  headingFont: "'Poppins', sans-serif",
  bodyFont: "'Inter', sans-serif",
};

export interface DraftData {
  id: string;
  name: string;
  data: FormData;
  timestamp: string;
}
