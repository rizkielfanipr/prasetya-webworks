import { formatRupiah, type OrderPrice } from './order-pricing.ts';

/** Labels for the WhatsApp order message: content.<locale>.order.message. */
export interface MessageText {
	greeting: string;
	intro: string;
	detail: string;
	package: string;
	template: string;
	templateId: string;
	domain: string;
	costs: string;
	domainUpgrade: string;
	total: string;
	custom: string;
	customer: string;
	name: string;
	business: string;
	whatsapp: string;
	email: string;
	category: string;
	notes: string;
	closing: string;
	thanks: string;
}

export interface MessageOrder {
	site: string;
	packageName: string;
	templateName: string;
	templateId: string;
	domain: string;
	price: OrderPrice;
	/** Display name and unit of an add-on by id. */
	addonName: (id: string) => string;
	perYear: string;
	customer: { name: string; business: string; whatsapp: string; email: string; category: string; notes: string };
}

/** Plain text that reads well in WhatsApp: headed blocks separated by blank lines, unselected add-ons left out. */
export function orderMessage(text: MessageText, order: MessageOrder) {
	const cost = (line: OrderPrice['lines'][number]) => {
		const label =
			line.kind === 'package'
				? order.packageName
				: line.kind === 'domain'
					? text.domainUpgrade.replace('{extension}', line.id)
					: `${order.addonName(line.id)}${line.quantity > 1 ? ` ×${line.quantity}` : ''}`;
		return `${label}: ${formatRupiah(line.subtotal)}${line.pricingType === 'yearly' ? order.perYear : ''}`;
	};
	const blocks = [
		[text.greeting.replace('{site}', order.site)],
		[text.intro],
		[text.detail],
		[
			`${text.package}: ${order.packageName}`,
			`${text.template}: ${order.templateName}`,
			`${text.templateId}: ${order.templateId}`,
			`${text.domain}: ${order.domain}`,
		],
		[text.costs],
		order.price.lines.map(cost),
		[`${text.total}: ${formatRupiah(order.price.total)}`],
		...(order.price.quotations.length ? [[text.custom], order.price.quotations.map((id) => `- ${order.addonName(id)}`)] : []),
		[text.customer],
		[
			`${text.name}: ${order.customer.name}`,
			`${text.business}: ${order.customer.business}`,
			`${text.whatsapp}: ${order.customer.whatsapp}`,
			`${text.email}: ${order.customer.email}`,
			`${text.category}: ${order.customer.category || '-'}`,
		],
		[text.notes],
		[order.customer.notes.trim() || '-'],
		[text.closing],
		[text.thanks],
	];
	return blocks.map((lines) => lines.join('\n')).join('\n\n');
}
