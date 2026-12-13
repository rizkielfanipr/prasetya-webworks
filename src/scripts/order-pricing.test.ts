import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../i18n/content.ts';
import { addons, domainOptions, orderPackages, packageIdFor } from '../data/order-options.ts';
import {
	formatRupiah,
	normalizeDomain,
	normalizeWhatsapp,
	parseDraft,
	priceOrder,
	upgradeSuggestion,
	validEmail,
	type OrderSelection,
} from './order-pricing.ts';

const order = (packageId: OrderSelection['packageId'], extension: string, chosen: [string, number][] = []) =>
	priceOrder({ packageId, extension, addons: chosen.map(([addonId, quantity]) => ({ addonId, quantity })) });

test('A: Starter, .my.id, no add-ons', () => assert.equal(order('starter', '.my.id').total, 249000));

test('B: Business, .com and Instagram Feed', () => assert.equal(order('business', '.com', [['instagram-feed', 1]]).total, 749000));

test('C: Starter, .web.id, 2 pages and 1 section', () => {
	const price = order('starter', '.web.id', [
		['extra-page', 2],
		['extra-section', 1],
	]);
	assert.equal(price.total, 484000);
	assert.equal(price.lines.find((line) => line.id === 'extra-page')?.subtotal, 150000);
});

test('D: features Business includes are never charged', () => {
	const price = order('business', '.my.id', [
		['google-analytics', 1],
		['live-chat', 1],
	]);
	assert.equal(price.total, 499000);
	assert.deepEqual(price.ignored, ['google-analytics', 'live-chat']);
});

test('E: a yearly add-on counts its first year', () => {
	const price = order('business', '.com', [['extra-email', 2]]);
	assert.equal(price.total, 749000);
	assert.equal(price.lines.find((line) => line.id === 'extra-email')?.pricingType, 'yearly');
});

test('F: invalid quantities and quotation services stay out of the total', () => {
	const price = order('starter', '.my.id', [
		['extra-page', -1],
		['extra-page', 5],
		['extra-page', 1.5],
		['instagram-feed', 2],
		['no-such-addon', 1],
		['custom-feature', 1],
	]);
	assert.equal(price.total, 249000);
	assert.deepEqual(price.quotations, ['custom-feature']);
	assert.equal(price.ignored.length, 5);
});

test('F: invalid domain, email and WhatsApp input is refused', () => {
	assert.equal(normalizeDomain('kopi budi').error, 'space');
	assert.equal(normalizeDomain('').error, 'required');
	assert.equal(normalizeDomain('-kopi').error, 'hyphen');
	assert.equal(normalizeDomain('kopi_budi').error, 'characters');
	assert.equal(normalizeDomain('a'.repeat(64)).error, 'length');
	assert.deepEqual(normalizeDomain('https://www.KopiBudi.co.id/menu'), { name: 'kopibudi', extension: '.co.id' });
	assert.deepEqual(normalizeDomain('kopi-budi'), { name: 'kopi-budi', extension: undefined });
	assert.equal(validEmail('budi@example'), false);
	assert.equal(validEmail('budi@example.com'), true);
	assert.equal(normalizeWhatsapp('0812-3456-7890'), '6281234567890');
	assert.equal(normalizeWhatsapp('+62 812 3456 7890'), '6281234567890');
	assert.equal(normalizeWhatsapp('021 555 1234'), undefined);
});

test('G: a saved draft comes back with the same total, and a broken one starts fresh', () => {
	const saved = JSON.stringify({
		schemaVersion: 1,
		packageId: 'starter',
		templateId: '0001',
		domain: { name: 'kopibudi', extension: '.web.id' },
		addons: [
			{ addonId: 'extra-page', quantity: 2 },
			{ addonId: 'extra-section', quantity: 9 },
		],
		currentStep: 7,
	});
	const draft = parseDraft(saved, 4);
	assert.equal(draft.currentStep, 3);
	assert.deepEqual(draft.addons, [{ addonId: 'extra-page', quantity: 2 }]);
	assert.equal(priceOrder({ packageId: draft.packageId!, extension: draft.domain.extension, addons: draft.addons }).total, 449000);
	assert.equal(parseDraft('{not json', 4).packageId, undefined);
	assert.equal(parseDraft(JSON.stringify({ schemaVersion: 99, packageId: 'starter' }), 4).packageId, undefined);
	assert.equal(parseDraft(JSON.stringify({ schemaVersion: 1, packageId: 'gold', templateId: '../x' }), 4).templateId, undefined);
});

test('H: Starter reaching the Business price suggests Business without extra charges', () => {
	const selection: OrderSelection = {
		packageId: 'starter',
		extension: '.my.id',
		addons: [
			{ addonId: 'extra-page', quantity: 2 },
			{ addonId: 'live-chat', quantity: 1 },
			{ addonId: 'google-analytics', quantity: 1 },
		],
	};
	const suggestion = upgradeSuggestion(selection);
	assert.equal(suggestion?.currentTotal, 499000);
	assert.equal(suggestion?.price.total, 499000);
	assert.deepEqual(suggestion?.selection.addons, []);
	assert.equal(upgradeSuggestion({ ...selection, addons: [{ addonId: 'extra-page', quantity: 1 }] }), undefined);
});

test('H: an upgrade keeps add-ons Business does not cover', () => {
	const suggestion = upgradeSuggestion({
		packageId: 'starter',
		extension: '.my.id',
		addons: [
			{ addonId: 'extra-page', quantity: 4 },
			{ addonId: 'extra-section', quantity: 2 },
		],
	});
	assert.deepEqual(suggestion?.selection.addons, [{ addonId: 'extra-section', quantity: 2 }]);
	assert.equal(suggestion?.price.total, 569000);
});

test('configuration and copy agree', () => {
	for (const locale of ['id', 'en'] as const) {
		for (const item of content[locale].packages) {
			const id = packageIdFor(item.code);
			assert.ok(id, `${item.code} has an order configuration`);
			assert.equal(item.price, formatRupiah(orderPackages[id].amount));
		}
		for (const item of addons)
			assert.ok(content[locale].orderOptions.addons[item.id as keyof typeof content.id.orderOptions.addons], item.id);
	}
	assert.equal(new Set(domainOptions.map((item) => item.extension)).size, domainOptions.length);
});

test('WhatsApp message lists only chosen add-ons, the total and custom requests', async () => {
	const { orderMessage } = await import('./order-message.ts');
	const names = content.id.orderOptions.addons;
	const order = {
		site: 'Prasetya Webworks',
		packageName: 'Paket Business',
		templateName: 'Agenci',
		templateId: '#0001',
		domain: 'namabisnis.com',
		price: priceOrder({
			packageId: 'business',
			extension: '.com',
			addons: [
				{ addonId: 'instagram-feed', quantity: 1 },
				{ addonId: 'extra-email', quantity: 2 },
				{ addonId: 'migration', quantity: 1 },
			],
		}),
		addonName: (id: string) => names[id as keyof typeof names].name,
		perYear: '/tahun',
		customer: { name: 'Budi', business: 'Kopi Budi', whatsapp: '6281234567890', email: 'budi@example.com', category: '', notes: '' },
	};
	const message = orderMessage(content.id.order.message, order);
	assert.match(message, /^Halo \*Prasetya Webworks\*!\nSaya ingin memesan website/);
	assert.match(message, /• Template: \*Agenci\* _\(#0001\)_/);
	assert.match(
		message,
		/• Paket Business: Rp499\.000\n• Upgrade Domain \.com: Rp200\.000\n• Instagram Feed: Rp50\.000\n• Tambahan email bisnis ×2: Rp50\.000\/tahun/,
	);
	assert.match(message, /\*Total Tahun Pertama: Rp799\.000\*/);
	assert.match(message, /_Belum termasuk total, mohon info penawarannya\._\n• Migrasi website/);
	assert.doesNotMatch(message, /Live Chat|Google Analytics/);
	// Empty optional fields are left out, not shown as "-".
	assert.doesNotMatch(message, /Kategori|CATATAN/);
	const withNotes = orderMessage(content.id.order.message, {
		...order,
		customer: { ...order.customer, notes: 'Warna hijau\n\n Logo baru ' },
	});
	assert.match(withNotes, /\*CATATAN\*\n_Warna hijau_\n_Logo baru_/);
});
