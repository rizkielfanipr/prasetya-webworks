// Renders slides to out/<id>.png: `npm run build` for all, `npm run build -- feed sorotan/paket` for some.
import { createReadStream, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { buildSync } from 'esbuild';
import { chromium } from 'playwright-core';
import { COVERS } from './covers.js';
import { FACTS, SLIDES } from './slides.js';

const here = import.meta.dirname;
const site = join(here, '../..');
const wanted = process.argv.slice(2);
const ids = [...Object.keys(SLIDES), ...Object.keys(COVERS)].filter(
	(id) => !wanted.length || wanted.some((prefix) => id.startsWith(prefix)),
);
if (!ids.length) throw new Error(`No slide matches ${wanted.join(', ')}`);

const siteText = ['src/i18n/content.ts', 'src/config/site.ts'].map((file) => readFileSync(join(site, file), 'utf8').toLowerCase()).join();
const outdated = FACTS.filter((fact) => !siteText.includes(fact.toLowerCase()));
if (outdated.length) throw new Error(`Not on the site any more, update slides.js: ${outdated.join(' | ')}`);

const bundle = buildSync({ entryPoints: [join(here, 'page.js')], bundle: true, write: false }).outputFiles[0].text;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const server = createServer((request, response) => {
	const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
	response.setHeader('content-type', TYPES[extname(path)] ?? 'application/octet-stream');
	if (path.endsWith('/bundle.js')) return response.end(bundle);
	const file = join(site, path);
	if (!extname(file) || !existsSync(file)) return response.writeHead(404).end();
	createReadStream(file).pipe(response);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] });
async function render(id) {
	const height = COVERS[id] || SLIDES[id].story ? 1920 : 1350;
	const page = await browser.newPage({ viewport: { width: 1080, height } });
	if (COVERS[id]) await page.setContent(`<style>body{margin:0}svg{display:block}</style>${COVERS[id]}`);
	else {
		await page.goto(`http://127.0.0.1:${server.address().port}/tools/instagram/index.html?id=${id}`);
		await page.waitForFunction('window.done || window.failure', null, { timeout: 60_000 });
		const failure = await page.evaluate('window.failure');
		if (failure) throw new Error(`${id}: ${failure}`);
	}
	const path = join(here, 'out', `${id}.png`);
	mkdirSync(dirname(path), { recursive: true });
	await page.screenshot({ path });
	await page.close();
	console.log(path);
}

try {
	const queue = [...ids];
	await Promise.all(
		[1, 2].map(async () => {
			for (let id; (id = queue.shift());) await render(id);
		}),
	);
} finally {
	await browser.close();
	server.close();
}
