/**
 * Business rules of the order configurator: package amounts and entitlements, domain extensions and add-ons.
 * Prices are first-year estimates in rupiah, confirmed by the team before payment (ADR 0015).
 * Names and descriptions shown to customers live in src/i18n/content.ts under `orderOptions`, keyed by these ids.
 */

export type PackageId = 'starter' | 'business';

export interface PackageConfig {
	/** Permanent platform package code. */
	code: string;
	amount: number;
	/** Entitlements an add-on can top up (see Addon.covers). */
	pages: number;
	revisions: number;
	emails: number;
}

export const orderPackages: Record<PackageId, PackageConfig> = {
	starter: { code: 'PW-STARTER', amount: 249000, pages: 1, revisions: 1, emails: 1 },
	business: { code: 'PW-BUSINESS', amount: 499000, pages: 5, revisions: 2, emails: 3 },
};

export const packageIds = Object.keys(orderPackages) as PackageId[];

export const isPackageId = (value: unknown): value is PackageId => typeof value === 'string' && value in orderPackages;

/** "PW-STARTER" → "starter". */
export const packageIdFor = (code: string) => packageIds.find((id) => orderPackages[id].code === code);

export type DomainCategory = 'free' | 'economy' | 'professional';

export interface DomainOption {
	extension: string;
	category: DomainCategory;
	upgradePrice: number;
	isActive: boolean;
	isRecommended: boolean;
	/** Free only through a registry promotion; renewal can cost far more than the first year. */
	isPromotional: boolean;
	requiresDocument: boolean;
}

const domain = (extension: string, category: DomainCategory, upgradePrice: number, extra: Partial<DomainOption> = {}): DomainOption => ({
	extension,
	category,
	upgradePrice,
	isActive: true,
	isRecommended: false,
	isPromotional: false,
	requiresDocument: false,
	...extra,
});

// shortcut: requiresDocument follows PANDI's usual rules (.id needs an Indonesian ID, .co.id company papers); confirm with the registrar.
export const domainOptions: DomainOption[] = [
	domain('.my.id', 'free', 0),
	domain('.site', 'free', 0, { isPromotional: true }),
	domain('.online', 'free', 0, { isPromotional: true }),
	domain('.store', 'free', 0, { isPromotional: true }),
	domain('.biz.id', 'economy', 50000),
	domain('.web.id', 'economy', 50000),
	domain('.com', 'professional', 200000, { isRecommended: true }),
	domain('.id', 'professional', 350000, { requiresDocument: true }),
	domain('.org', 'professional', 350000),
	domain('.net', 'professional', 350000),
	domain('.co.id', 'professional', 400000, { requiresDocument: true }),
];

export const domainCategories: DomainCategory[] = ['free', 'economy', 'professional'];

export const DEFAULT_EXTENSION = '.my.id';

export type AddonCategory = 'design' | 'integration' | 'infrastructure' | 'custom';

export type PricingType = 'one_time' | 'yearly' | 'monthly' | 'quotation';

export interface Addon {
	id: string;
	category: AddonCategory;
	/** Rupiah per unit; null for services priced by quotation. */
	price: number | null;
	pricingType: PricingType;
	quantityEnabled: boolean;
	maxQuantity: number;
	/** Packages that already include it: shown as included, never charged. */
	includedIn: PackageId[];
	availableFor: PackageId[];
	isActive: boolean;
	/** Extra units of a package entitlement, so an upgrade can count what the bigger package already covers. */
	covers?: 'pages' | 'revisions' | 'emails';
}

const all: PackageId[] = ['starter', 'business'];

const addon = (id: string, category: AddonCategory, price: number | null, extra: Partial<Addon> = {}): Addon => ({
	id,
	category,
	price,
	pricingType: price === null ? 'quotation' : 'one_time',
	quantityEnabled: false,
	maxQuantity: 1,
	includedIn: [],
	availableFor: all,
	isActive: true,
	...extra,
});

/** Change prices and quantity limits here; the configurator and the totals follow. */
export const addons: Addon[] = [
	addon('extra-page', 'design', 75000, { quantityEnabled: true, maxQuantity: 4, covers: 'pages' }),
	addon('extra-section', 'design', 35000, { quantityEnabled: true, maxQuantity: 5 }),
	addon('extra-revision', 'design', 50000, { quantityEnabled: true, maxQuantity: 3, covers: 'revisions' }),
	addon('product-upload', 'design', 50000, { quantityEnabled: true, maxQuantity: 5 }),
	addon('article', 'design', 50000, { quantityEnabled: true, maxQuantity: 5 }),
	addon('live-chat', 'integration', 50000, { includedIn: ['business'] }),
	addon('google-analytics', 'integration', 50000, { includedIn: ['business'] }),
	addon('search-console', 'integration', 35000, { includedIn: ['business'] }),
	addon('meta-pixel', 'integration', 50000, { includedIn: ['business'] }),
	addon('instagram-feed', 'integration', 50000),
	addon('extra-form', 'integration', 35000, { quantityEnabled: true, maxQuantity: 3 }),
	addon('reservation-form', 'integration', 50000, { includedIn: ['business'] }),
	addon('extra-map', 'integration', 15000, { quantityEnabled: true, maxQuantity: 5 }),
	addon('extra-whatsapp', 'integration', 25000, { quantityEnabled: true, maxQuantity: 3 }),
	addon('extra-email', 'infrastructure', 25000, { pricingType: 'yearly', quantityEnabled: true, maxQuantity: 5, covers: 'emails' }),
	addon('custom-section', 'custom', null),
	addon('custom-page', 'custom', null),
	addon('copywriting', 'custom', null),
	addon('extra-language', 'custom', null),
	addon('migration', 'custom', null),
	addon('hosting-upgrade', 'custom', null),
	addon('content-maintenance', 'custom', null),
	addon('custom-feature', 'custom', null),
];

export const addonCategories: AddonCategory[] = ['design', 'integration', 'infrastructure', 'custom'];

export const businessCategories = [
	'umkm',
	'culinary',
	'retail',
	'company-profile',
	'professional-services',
	'education',
	'organization',
	'personal',
	'other',
] as const;
