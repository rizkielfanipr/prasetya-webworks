import { formatRupiah, type OrderPrice } from './order-pricing.ts';

/** Labels for the WhatsApp order message: content.<locale>.order.message. */
export interface MessageText {
	greeting: string;
	intro: string;
	detail: string;
	package: string;
	template: string;
	domain: string;
	costs: string;
	domainUpgrade: string;
	total: string;
	estimate: string;
	custom: string;
	customNote: string;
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

const bold = (value: string) => `*${value}*`;
const italic = (value: string) => `_${value}_`;

/**
 * WhatsApp-formatted text (*bold*, _italic_): headed blocks separated by blank lines.
 * Unselected add-ons and empty optional fields are left out.
 */
export function orderMessage(text: MessageText, order: MessageOrder) {
	const cost = (line: OrderPrice['lines'][number]) => {
		const label =
			line.kind === 'package'
				? order.packageName
				: line.kind === 'domain'
					? text.domainUpgrade.replace('{extension}', line.id)
					: `${order.addonName(line.id)}${line.quantity > 1 ? ` ×${line.quantity}` : ''}`;
		return `• ${label}: ${formatRupiah(line.subtotal)}${line.pricingType === 'yearly' ? order.perYear : ''}`;
	};
	const { customer } = order;
	// WhatsApp formatting stops at a line break, so each line of the notes is italicised on its own.
	const notes = customer.notes
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean)
		.map(italic);
	const blocks = [
		[text.greeting.replace('{site}', bold(order.site)), text.intro],
		[
			bold(text.detail),
			`• ${text.package}: ${bold(order.packageName)}`,
			`• ${text.template}: ${bold(order.templateName)} ${italic(`(${order.templateId})`)}`,
			`• ${text.domain}: ${bold(order.domain)}`,
		],
		[
			bold(text.costs),
			...order.price.lines.map(cost),
			'━━━━━━━━━━━━━━',
			bold(`${text.total}: ${formatRupiah(order.price.total)}`),
			italic(text.estimate),
		],
		...(order.price.quotations.length
			? [[bold(text.custom), italic(text.customNote), ...order.price.quotations.map((id) => `• ${order.addonName(id)}`)]]
			: []),
		[
			bold(text.customer),
			`• ${text.name}: ${customer.name}`,
			`• ${text.business}: ${customer.business}`,
			`• ${text.whatsapp}: ${customer.whatsapp}`,
			`• ${text.email}: ${customer.email}`,
			...(customer.category ? [`• ${text.category}: ${customer.category}`] : []),
		],
		...(notes.length ? [[bold(text.notes), ...notes]] : []),
		[text.closing, text.thanks],
	];
	return blocks.map((lines) => lines.join('\n')).join('\n\n');
}
