// Refreshes screens/*.webp, the pages shown on the laptop and phone, from the live sites.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const PAGES = {
	template: 'https://preview.prasetyawebworks.id/template-0242/',
	site: 'https://prasetyawebworks.id/',
};
const DEVICES = {
	desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
	mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true },
};

// Some Indonesian ISPs rewrite plain DNS, so look the addresses up over HTTPS.
const rules = await Promise.all(
	Object.values(PAGES).map(async (url) => {
		const { hostname } = new URL(url);
		const response = await fetch(`https://1.1.1.1/dns-query?name=${hostname}&type=A`, {
			headers: { accept: 'application/dns-json' },
		});
		const record = (await response.json()).Answer?.find((answer) => answer.type === 1);
		if (!record) throw new Error(`No address for ${hostname}`);
		return `MAP ${hostname} ${record.data}`;
	}),
);

const browser = await chromium.launch({ channel: 'chrome', args: [`--host-resolver-rules=${rules.join(',')}`] });
try {
	for (const [name, url] of Object.entries(PAGES))
		for (const [device, options] of Object.entries(DEVICES)) {
			const page = await browser.newPage({ ...options, reducedMotion: 'reduce' });
			const response = await page.goto(url, { waitUntil: 'load', timeout: 45_000 });
			if (!response.ok()) throw new Error(`${url} answered ${response.status()}`);
			await page.waitForTimeout(3000);
			const png = (await page.screenshot()).toString('base64');
			// Chrome converts to WebP itself, so no image library is needed.
			const webp = await page.evaluate(async (data) => {
				const image = new Image();
				image.src = `data:image/png;base64,${data}`;
				await image.decode();
				const canvas = document.createElement('canvas');
				canvas.width = image.width;
				canvas.height = image.height;
				canvas.getContext('2d').drawImage(image, 0, 0);
				return canvas.toDataURL('image/webp', 0.95).split(',')[1];
			}, png);
			writeFileSync(join(import.meta.dirname, 'screens', `${name}-${device}.webp`), Buffer.from(webp, 'base64'));
			console.log(`${name}-${device}`);
			await page.close();
		}
} finally {
	await browser.close();
}
