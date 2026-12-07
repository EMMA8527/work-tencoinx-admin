/**
 * Default countries, currencies, KYC tiers and KYC document types offered by "Import defaults"
 * on the Currencies & Rates page. Imports only add what is missing, so edits made in the
 * dashboard are never overwritten.
 */

export type DefaultFiatCurrency = {
  id: string;
  country: string;
  countryCode: string;
  flag: string;
  currencyName: string;
  currencyCode: string;
  symbol: string;
  phonePrefix: string;
  lang: string;
  paymentMethods: ("bank_transfer" | "mobile_money" | "card")[];
  minDeposit: number;
  maxDeposit: number;
  minWithdraw: number;
  maxWithdraw: number;
};

export type DefaultKycTier = {
  level: number;
  title: string;
  requirements: string[];
  dailyLimitLocal: number;
  monthlyLimitLocal: number;
  documentTypes: string[];
};

export type DefaultKycDocumentType = {
  type: string;
  label: string;
  description: string;
  requiresIdNumber: boolean;
  requiresDocumentUpload: boolean;
  requiresBackImage: boolean;
  estimatedMinutes: string;
};

export const DEFAULT_FIAT_CURRENCIES: DefaultFiatCurrency[] = [
  { id: "ng_ngn", country: "Nigeria", countryCode: "NG", flag: "🇳🇬", currencyName: "Naira", currencyCode: "NGN", symbol: "₦", phonePrefix: "+234", lang: "en", paymentMethods: ["bank_transfer", "mobile_money"], minDeposit: 1000, maxDeposit: 10000000, minWithdraw: 500, maxWithdraw: 5000000 },
  { id: "gh_ghs", country: "Ghana", countryCode: "GH", flag: "🇬🇭", currencyName: "Cedi", currencyCode: "GHS", symbol: "GH₵", phonePrefix: "+233", lang: "en", paymentMethods: ["bank_transfer", "mobile_money"], minDeposit: 10, maxDeposit: 100000, minWithdraw: 5, maxWithdraw: 50000 },
  { id: "ke_kes", country: "Kenya", countryCode: "KE", flag: "🇰🇪", currencyName: "Kenyan Shilling", currencyCode: "KES", symbol: "KSh", phonePrefix: "+254", lang: "en", paymentMethods: ["bank_transfer", "mobile_money"], minDeposit: 100, maxDeposit: 1000000, minWithdraw: 50, maxWithdraw: 500000 },
  { id: "ug_ugx", country: "Uganda", countryCode: "UG", flag: "🇺🇬", currencyName: "Ugandan Shilling", currencyCode: "UGX", symbol: "USh", phonePrefix: "+256", lang: "en", paymentMethods: ["bank_transfer", "mobile_money"], minDeposit: 5000, maxDeposit: 50000000, minWithdraw: 2000, maxWithdraw: 20000000 },
  { id: "tz_tzs", country: "Tanzania", countryCode: "TZ", flag: "🇹🇿", currencyName: "Tanzanian Shilling", currencyCode: "TZS", symbol: "TSh", phonePrefix: "+255", lang: "en", paymentMethods: ["bank_transfer", "mobile_money"], minDeposit: 5000, maxDeposit: 50000000, minWithdraw: 2000, maxWithdraw: 20000000 },
  { id: "za_zar", country: "South Africa", countryCode: "ZA", flag: "🇿🇦", currencyName: "Rand", currencyCode: "ZAR", symbol: "R", phonePrefix: "+27", lang: "en", paymentMethods: ["bank_transfer", "card"], minDeposit: 50, maxDeposit: 500000, minWithdraw: 20, maxWithdraw: 250000 },
  { id: "eg_egp", country: "Egypt", countryCode: "EG", flag: "🇪🇬", currencyName: "Egyptian Pound", currencyCode: "EGP", symbol: "E£", phonePrefix: "+20", lang: "en", paymentMethods: ["bank_transfer"], minDeposit: 100, maxDeposit: 500000, minWithdraw: 50, maxWithdraw: 250000 },
  { id: "cm_xaf", country: "Cameroon", countryCode: "CM", flag: "🇨🇲", currencyName: "Central African CFA Franc", currencyCode: "XAF", symbol: "FCFA", phonePrefix: "+237", lang: "en", paymentMethods: ["mobile_money"], minDeposit: 1000, maxDeposit: 5000000, minWithdraw: 500, maxWithdraw: 2500000 },
  { id: "ci_xof", country: "Côte d'Ivoire", countryCode: "CI", flag: "🇨🇮", currencyName: "West African CFA Franc", currencyCode: "XOF", symbol: "CFA", phonePrefix: "+225", lang: "fr", paymentMethods: ["mobile_money"], minDeposit: 1000, maxDeposit: 5000000, minWithdraw: 500, maxWithdraw: 2500000 },
  { id: "et_etb", country: "Ethiopia", countryCode: "ET", flag: "🇪🇹", currencyName: "Ethiopian Birr", currencyCode: "ETB", symbol: "Br", phonePrefix: "+251", lang: "en", paymentMethods: ["mobile_money"], minDeposit: 100, maxDeposit: 500000, minWithdraw: 50, maxWithdraw: 250000 },
  { id: "mw_mwk", country: "Malawi", countryCode: "MW", flag: "🇲🇼", currencyName: "Malawian Kwacha", currencyCode: "MWK", symbol: "MK", phonePrefix: "+265", lang: "en", paymentMethods: ["mobile_money"], minDeposit: 5000, maxDeposit: 50000000, minWithdraw: 2000, maxWithdraw: 20000000 },
  { id: "sn_xof", country: "Senegal", countryCode: "SN", flag: "🇸🇳", currencyName: "West African CFA Franc", currencyCode: "XOF", symbol: "CFA", phonePrefix: "+221", lang: "fr", paymentMethods: ["mobile_money"], minDeposit: 1000, maxDeposit: 5000000, minWithdraw: 500, maxWithdraw: 2500000 },
  { id: "rw_rwf", country: "Rwanda", countryCode: "RW", flag: "🇷🇼", currencyName: "Rwandan Franc", currencyCode: "RWF", symbol: "FRw", phonePrefix: "+250", lang: "en", paymentMethods: ["mobile_money"], minDeposit: 1000, maxDeposit: 10000000, minWithdraw: 500, maxWithdraw: 5000000 },
  { id: "zm_zmw", country: "Zambia", countryCode: "ZM", flag: "🇿🇲", currencyName: "Zambian Kwacha", currencyCode: "ZMW", symbol: "ZK", phonePrefix: "+260", lang: "en", paymentMethods: ["mobile_money"], minDeposit: 20, maxDeposit: 200000, minWithdraw: 10, maxWithdraw: 100000 },
];

const NIGERIA_ID_DOCUMENTS = ["BVN", "NIN", "International Passport", "Driver's License", "Voter's Card"];
const GENERIC_ID_DOCUMENTS = ["National ID", "International Passport", "Driver's License"];

/**
 * Two tiers per country: tier 1 is phone verification, tier 2 is identity verification
 * with one of the country's ID documents. A limit of 0 means unlimited.
 */
export const DEFAULT_KYC_TIERS: Record<string, DefaultKycTier[]> = {
  NG: [
    { level: 1, title: "Phone Verification", requirements: ["Phone number verification"], dailyLimitLocal: 50000, monthlyLimitLocal: 200000, documentTypes: [] },
    { level: 2, title: "Identity Verification", requirements: ["BVN, NIN, passport or other government ID"], dailyLimitLocal: 500000, monthlyLimitLocal: 2000000, documentTypes: NIGERIA_ID_DOCUMENTS },
  ],
  KE: [
    { level: 1, title: "Phone Verification", requirements: ["Phone number verification"], dailyLimitLocal: 100000, monthlyLimitLocal: 400000, documentTypes: [] },
    { level: 2, title: "Identity Verification", requirements: ["National ID, passport or driver's license"], dailyLimitLocal: 500000, monthlyLimitLocal: 2000000, documentTypes: GENERIC_ID_DOCUMENTS },
  ],
  GH: [
    { level: 1, title: "Phone Verification", requirements: ["Phone number verification"], dailyLimitLocal: 5000, monthlyLimitLocal: 20000, documentTypes: [] },
    { level: 2, title: "Identity Verification", requirements: ["Ghana Card, passport or driver's license"], dailyLimitLocal: 50000, monthlyLimitLocal: 200000, documentTypes: GENERIC_ID_DOCUMENTS },
  ],
  ZA: [
    { level: 1, title: "Phone Verification", requirements: ["Phone number verification"], dailyLimitLocal: 5000, monthlyLimitLocal: 25000, documentTypes: [] },
    { level: 2, title: "Identity Verification", requirements: ["SA ID, passport or driver's license"], dailyLimitLocal: 50000, monthlyLimitLocal: 200000, documentTypes: GENERIC_ID_DOCUMENTS },
  ],
  EG: [
    { level: 1, title: "Phone Verification", requirements: ["Phone number verification"], dailyLimitLocal: 10000, monthlyLimitLocal: 50000, documentTypes: [] },
    { level: 2, title: "Identity Verification", requirements: ["National ID, passport or driver's license"], dailyLimitLocal: 100000, monthlyLimitLocal: 500000, documentTypes: GENERIC_ID_DOCUMENTS },
  ],
};

const NIGERIA_DOCUMENT_TYPES: DefaultKycDocumentType[] = [
  { type: "BVN", label: "BVN Verification", description: "Bank Verification Number (11 digits)", requiresIdNumber: true, requiresDocumentUpload: false, requiresBackImage: false, estimatedMinutes: "Instant" },
  { type: "NIN", label: "National ID (NIN)", description: "National Identification Number slip or card", requiresIdNumber: true, requiresDocumentUpload: false, requiresBackImage: false, estimatedMinutes: "1-2 min" },
  { type: "INTERNATIONAL_PASSPORT", label: "International Passport", description: "Valid Nigerian passport", requiresIdNumber: false, requiresDocumentUpload: true, requiresBackImage: true, estimatedMinutes: "2-5 min" },
  { type: "DRIVERS_LICENSE", label: "Driver's License", description: "Valid Nigerian driving license", requiresIdNumber: false, requiresDocumentUpload: true, requiresBackImage: true, estimatedMinutes: "2-5 min" },
  { type: "VOTERS_CARD", label: "Voter's Card", description: "Permanent voter card (PVC)", requiresIdNumber: false, requiresDocumentUpload: true, requiresBackImage: true, estimatedMinutes: "2-5 min" },
];

const GENERIC_DOCUMENT_TYPES: DefaultKycDocumentType[] = [
  { type: "INTERNATIONAL_PASSPORT", label: "International Passport", description: "Valid international passport", requiresIdNumber: false, requiresDocumentUpload: true, requiresBackImage: true, estimatedMinutes: "2-5 min" },
  { type: "DRIVERS_LICENSE", label: "Driver's License", description: "Valid driving license", requiresIdNumber: false, requiresDocumentUpload: true, requiresBackImage: true, estimatedMinutes: "2-5 min" },
  { type: "NIN", label: "National ID", description: "National identification document", requiresIdNumber: false, requiresDocumentUpload: true, requiresBackImage: true, estimatedMinutes: "2-5 min" },
];

export const DEFAULT_KYC_DOCUMENT_TYPES: Record<string, DefaultKycDocumentType[]> = {
  NG: NIGERIA_DOCUMENT_TYPES,
  GH: GENERIC_DOCUMENT_TYPES,
  KE: GENERIC_DOCUMENT_TYPES,
  ZA: GENERIC_DOCUMENT_TYPES,
  EG: GENERIC_DOCUMENT_TYPES,
};
