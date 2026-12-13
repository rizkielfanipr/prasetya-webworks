import { content, type Locale } from '../i18n/content';
import { catalogPath } from '../data/templates';

/**
 * Home section links shared by the header and footer, in the order the sections appear on the page.
 * `base` is empty on the home page (links scroll within it) and the home path elsewhere.
 * Away from home, "Templates" opens the full catalog rather than the six-design preview on home.
 */
export function navLinks(locale: Locale, base: string, showPartners = false) {
	const t = content[locale].nav;
	return [
		...(showPartners ? [{ href: `${base}#partners`, label: t.partners }] : []),
		{ href: base ? catalogPath(locale) : '#templates', label: t.templates },
		{ href: `${base}#why-us`, label: t.whyUs },
		{ href: `${base}#process`, label: t.process },
		{ href: `${base}#packages`, label: t.packages },
		{ href: `${base}#faq`, label: t.faq },
	];
}
