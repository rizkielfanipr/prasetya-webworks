/**
 * Order configurator logic without the DOM: prices, input checks and the saved draft. Totals are always recomputed
 * from the configuration, never stored. Tested by order-pricing.test.ts (`npm test`); imports carry .ts so Node can run it.
 */
import {
	addons,
	DEFAULT_EXTENSION,
	domainOptions,
	isPackageId,
	orderPackages,
	type Addon,
	type PackageId,
	type PricingType,
} from '../data/order-options.ts';

export interface AddonChoice {
	addonId: string;
	quantity: number;
}

export interface OrderSelection {
	packageId: PackageId;
	extension: string;
	addons: AddonChoice[];
}

export interface PriceLine {
	kind: 'package' | 'domain' | 'addon';
	id: string;
	quantity: number;
	unitPrice: number;
	subtotal: number;
	pricingType: PricingType;
}

export interface OrderPrice {
	/** One-time costs plus the first year of yearly ones. */
	total: number;
	lines: PriceLine[];
	/** Charged later or by quotation: listed, never in the total. */
	monthly: PriceLine[];
	quotations: string[];
	/** Choices that were dropped: included in the package, unavailable, or an invalid quantity. */
	ignored: string[];
}

const addonById = new Map(addons.map((item) => [item.id, item]));

export const findAddon = (id: string) => addonById.get(id);

export const findDomain = (extension: string) => domainOptions.find((item) => item.extension === extension && item.isActive);

export const isIncluded = (item: Addon, packageId: PackageId) => item.includedIn.includes(packageId);

/** Why an add-on cannot be bought on this package, or undefined when it can. */
export function addonBlock(item: Addon | undefined, packageId: PackageId): 'unknown' | 'inactive' | 'included' | 'unavailable' | undefined {
	if (!item) return 'unknown';
	if (!item.isActive) return 'inactive';
	if (isIncluded(item, packageId)) return 'included';
	if (!item.availableFor.includes(packageId)) return 'unavailable';
	return undefined;
}

export const validQuantity = (item: Addon, quantity: number) =>
	Number.isInteger(quantity) && quantity >= 1 && quantity <= (item.quantityEnabled ? item.maxQuantity : 1);

export function priceOrder(selection: OrderSelection): OrderPrice {
	const pack = orderPackages[selection.packageId];
	const lines: PriceLine[] = [
		{ kind: 'package', id: selection.packageId, quantity: 1, unitPrice: pack.amount, subtotal: pack.amount, pricingType: 'one_time' },
	];
	const domain = findDomain(selection.extension) ?? findDomain(DEFAULT_EXTENSION)!;
	if (domain.upgradePrice > 0) {
		lines.push({
			kind: 'domain',
			id: domain.extension,
			quantity: 1,
			unitPrice: domain.upgradePrice,
			subtotal: domain.upgradePrice,
			pricingType: 'one_time',
		});
	}
	const monthly: PriceLine[] = [];
	const quotations: string[] = [];
	const ignored: string[] = [];
	for (const choice of selection.addons) {
		const item = findAddon(choice.addonId);
		if (addonBlock(item, selection.packageId) || !item || !validQuantity(item, choice.quantity)) {
			ignored.push(choice.addonId);
			continue;
		}
		if (item.price === null || item.pricingType === 'quotation') {
			quotations.push(item.id);
			continue;
		}
		const line: PriceLine = {
			kind: 'addon',
			id: item.id,
			quantity: choice.quantity,
			unitPrice: item.price,
			subtotal: item.price * choice.quantity,
			pricingType: item.pricingType,
		};
		(item.pricingType === 'monthly' ? monthly : lines).push(line);
	}
	return { total: lines.reduce((sum, line) => sum + line.subtotal, 0), lines, monthly, quotations, ignored };
}

/** The same needs on another package: included add-ons dropped, entitlement top-ups reduced by what it already has. */
export function moveSelection(selection: OrderSelection, target: PackageId): OrderSelection {
	const from = orderPackages[selection.packageId];
	const to = orderPackages[target];
	const moved = selection.addons
		.map((choice) => {
			const item = findAddon(choice.addonId);
			if (!item || isIncluded(item, target)) return undefined;
			const quantity = item.covers ? Math.max(0, choice.quantity - (to[item.covers] - from[item.covers])) : choice.quantity;
			return quantity > 0 ? { addonId: choice.addonId, quantity } : undefined;
		})
		.filter((choice): choice is AddonChoice => choice !== undefined);
	return { ...selection, packageId: target, addons: moved };
}

export interface UpgradeSuggestion {
	selection: OrderSelection;
	price: OrderPrice;
	currentTotal: number;
}

/** Suggests Business when Starter plus add-ons reaches Business's price and Business covers the same needs for no more. */
export function upgradeSuggestion(selection: OrderSelection): UpgradeSuggestion | undefined {
	if (selection.packageId !== 'starter') return undefined;
	const currentTotal = priceOrder(selection).total;
	if (currentTotal < orderPackages.business.amount) return undefined;
	const upgraded = moveSelection(selection, 'business');
	const price = priceOrder(upgraded);
	return price.total <= currentTotal ? { selection: upgraded, price, currentTotal } : undefined;
}

export const formatRupiah = (amount: number) => `Rp${new Intl.NumberFormat('id-ID').format(amount)}`;

export type DomainError = 'required' | 'space' | 'characters' | 'hyphen' | 'length';

/**
 * The name part of what was typed as a domain, lowercased. A full domain is accepted: the protocol, "www." and a known
 * extension are removed so "KopiBudi.com" with .com chosen does not become kopibudi.com.com.
 */
export function normalizeDomain(typed: string): { name: string; extension?: string; error?: DomainError } {
	let value = typed.trim().toLowerCase();
	if (!value) return { name: '', error: 'required' };
	if (/\s/.test(value)) return { name: value, error: 'space' };
	value = value
		.replace(/^https?:\/\//, '')
		.replace(/^www\./, '')
		.replace(/\/.*$/, '');
	// Longest first, so ".co.id" wins over ".id".
	const known = [...domainOptions].sort((a, b) => b.extension.length - a.extension.length).find((item) => value.endsWith(item.extension));
	const extension = known && value.length > known.extension.length ? known.extension : undefined;
	const name = extension ? value.slice(0, -extension.length) : value;
	if (!/^[a-z0-9-]+$/.test(name)) return { name, extension, error: 'characters' };
	if (name.startsWith('-') || name.endsWith('-')) return { name, extension, error: 'hyphen' };
	// One DNS label: 1 to 63 characters.
	if (name.length > 63) return { name, extension, error: 'length' };
	return { name, extension };
}

export const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** Indonesian mobile number as 628…, from 08…, +62 8… or 62 8… with spaces or dashes; undefined when it is not one. */
export function normalizeWhatsapp(value: string) {
	const digits = value.replace(/[\s().-]/g, '').replace(/^\+/, '');
	const local = digits.startsWith('62') ? digits.slice(2) : digits.startsWith('0') ? digits.slice(1) : digits;
	return /^8\d{7,11}$/.test(local) ? `62${local}` : undefined;
}

export const DRAFT_SCHEMA_VERSION = 1;

/** What survives a reload: no name, email or phone (ADR 0015). */
export interface OrderDraft {
	schemaVersion: number;
	packageId?: PackageId;
	templateId?: string;
	domain: { name: string; extension: string };
	addons: AddonChoice[];
	currentStep: number;
}

export const emptyDraft = (): OrderDraft => ({
	schemaVersion: DRAFT_SCHEMA_VERSION,
	domain: { name: '', extension: DEFAULT_EXTENSION },
	addons: [],
	currentStep: 0,
});

export const validTemplateId = (value: unknown): value is string => typeof value === 'string' && /^\d{4}$/.test(value);

/** Reads a stored draft, keeping only what is still valid; anything unreadable or from another schema starts fresh. */
export function parseDraft(raw: string | null, stepCount: number): OrderDraft {
	const draft = emptyDraft();
	if (!raw) return draft;
	let data: Partial<OrderDraft>;
	try {
		data = JSON.parse(raw) as Partial<OrderDraft>;
	} catch {
		return draft;
	}
	if (!data || typeof data !== 'object' || data.schemaVersion !== DRAFT_SCHEMA_VERSION) return draft;
	if (isPackageId(data.packageId)) draft.packageId = data.packageId;
	if (validTemplateId(data.templateId)) draft.templateId = data.templateId;
	if (typeof data.domain?.name === 'string') draft.domain.name = data.domain.name.slice(0, 253);
	if (typeof data.domain?.extension === 'string' && findDomain(data.domain.extension)) draft.domain.extension = data.domain.extension;
	if (Array.isArray(data.addons)) {
		draft.addons = data.addons.filter((choice): choice is AddonChoice => {
			const item = findAddon(String(choice?.addonId));
			return item !== undefined && item.isActive && validQuantity(item, Number(choice.quantity));
		});
	}
	if (Number.isInteger(data.currentStep)) draft.currentStep = Math.min(Math.max(Number(data.currentStep), 0), stepCount - 1);
	return draft;
}
