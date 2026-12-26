/** Site-wide constants. Change them here instead of searching the components. */
export const site = {
	name: 'Prasetya Webworks',
	email: 'hello@prasetyawebworks.com',
	/** WhatsApp number that receives orders and questions, international format without "+". */
	whatsapp: '628995449805',
	/** Logo for light backgrounds, and the white-text version for dark ones (see docs/design.md). */
	logo: '/images/prasetya-webworks-logo.svg',
	logoOnDark: '/images/prasetya-webworks-logo-white.svg',
	/** 1200×630 preview image for search results and shared links (Open Graph). */
	ogImage: '/images/og-image.png',
	/** Square raster logo for structured data; Google does not use the SVG wordmark there. */
	logoSquare: '/favicon.png',
	/** Social profiles shown in the footer, in this order. Placeholders: replace with the real profile URLs before deploying. */
	social: [
		{ network: 'Instagram', icon: 'fa-instagram', url: 'https://www.instagram.com/' },
		{ network: 'TikTok', icon: 'fa-tiktok', url: 'https://www.tiktok.com/' },
		{ network: 'Facebook', icon: 'fa-facebook-f', url: 'https://www.facebook.com/' },
		{ network: 'LinkedIn', icon: 'fa-linkedin-in', url: 'https://www.linkedin.com/' },
	],
	/** Satamu, the digital invitation brand, promoted by the floating button above WhatsApp. `promoted: false` hides it while Satamu is closed. */
	satamu: { promoted: false as boolean, url: 'https://satamu.prasetyawebworks.id', mark: '/images/satamu-mark.svg' },
	/** WordPress Multisite that hosts the live template demos (see docs/wordpress-preview.md). */
	previewBaseUrl: 'https://preview.prasetyawebworks.web.id',
	/**
	 * Bar above the header on home and catalog pages: 'consult', 'promo' or 'speed' (copy in content.ts `announcement`), or null for none.
	 * 'promo' needs promoUntil (YYYY-MM-DD, last day of the promo) and hides itself after that day.
	 */
	announcement: { variant: 'consult' as 'consult' | 'promo' | 'speed' | null, promoUntil: '' },
	/** Prasetya Platform API. Empty turns online payment off, leaving WhatsApp orders only (see ADR 0012). */
	platformApiUrl: (import.meta.env.PUBLIC_PLATFORM_API_URL ?? '') as string,
} as const;
