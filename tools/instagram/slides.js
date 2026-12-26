// Every slide: its words, its 3D scene and where that scene sits. See docs/instagram.md.
// id = folder/name; slides that differ only by the last number form one carousel and share one gradient.

// Must match src/i18n/content.ts and src/config/site.ts; render.mjs refuses to run when they differ.
const PRICE = { starter: 'Rp249.000', business: 'Rp499.000' };
const TIME = { starter: '1–3 hari kerja', business: '3–7 hari kerja' };
const CONTACT = { whatsapp: '0899-5449-805', email: 'hello@prasetyawebworks.id', site: 'prasetyawebworks.id' };

const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
const numbered = (items) => `<ul class="numbered">${items.map((item, i) => `<li data-n="${i + 1}">${item}</li>`).join('')}</ul>`;
const rows = (items) => `<div class="rows">${items.map(([label, value]) => `<div><b>${label}</b><i>${value}</i></div>`).join('')}</div>`;
// The second line of a title is the emphasis: a colour block, or coloured text with plain = true.
const title = (first, second, plain) => `<h1${plain ? ' class="plain"' : ''}>${first}<br><em>${second}</em></h1>`;
const pack = (name, price, tag, items) => `<h2>${name}</h2><p class="price">${price}</p><p class="tag">${tag}</p>${list(items)}`;
const step = (n, heading, text) => `<div class="step"><b>${n}</b><h1>${heading}</h1></div><p>${text}</p>`;

const STEPS = [
	'Pilih paket & template',
	'Atur pesanan',
	'Verifikasi & pembayaran',
	'Kirim data & pengerjaan',
	'Serah terima & akses edit',
	'Website siap tampil!',
];
const STARTER = pack('Paket Starter', PRICE.starter, '1 halaman website untuk mulai online', [
	'Domain & hosting tahun pertama',
	'1 email bisnis profesional',
	'Integrasi WhatsApp & Google Maps',
	'1 kali revisi, garansi teknis 30 hari',
	`Estimasi ${TIME.starter}`,
]);
const BUSINESS = pack('Paket Business', PRICE.business, 'Hingga 5 halaman, fitur lebih lengkap', [
	'Domain & hosting tahun pertama',
	'3 email bisnis profesional',
	'Formulir reservasi & live chat',
	'2 kali revisi, maintenance teknis 1 tahun',
	`Estimasi ${TIME.business}`,
]);
const CUSTOM = pack('Paket Custom', 'Sesuai kebutuhan', 'Untuk website dan sistem yang lebih khusus', [
	'Desain custom & eksklusif',
	'Jumlah halaman & fitur fleksibel',
	'Toko online, web app & SaaS',
	'Integrasi API & payment gateway',
	'Konsultasi awal gratis',
]);

const feed = {
	'feed/1-perkenalan': {
		theme: 'orange',
		scene: 'hero',
		cy: 985,
		zoom: 0.79,
		layout: 'cover',
		icons: ['arrow-pointer', 'code'],
		html: `${title('Bikin website', 'nggak harus ribet.')}<p>Pilih template, kirim data bisnismu,<br>kami yang kerjakan.</p>`,
	},
	'feed/2-paket-1': {
		theme: 'cream',
		scene: 'box',
		cy: 945,
		zoom: 0.803,
		layout: 'cover',
		icons: ['tag', 'gift'],
		html: `${title('Website mulai', PRICE.starter)}<p>Harga jelas sejak awal. Geser untuk lihat isi paketnya.</p>`,
	},
	'feed/2-paket-2': {
		theme: 'cream',
		scene: 'one',
		cy: 1075,
		zoom: 0.778,
		layout: 'package',
		icons: ['globe', 'envelope'],
		html: STARTER,
	},
	'feed/2-paket-3': {
		theme: 'cream',
		scene: 'five',
		cy: 1070,
		zoom: 0.67,
		layout: 'package',
		icons: ['chart-simple', 'calendar-check'],
		html: BUSINESS,
	},
	'feed/2-paket-4': {
		theme: 'cream',
		scene: 'custom',
		cy: 1095,
		zoom: 0.67,
		layout: 'package',
		icons: ['puzzle-piece', 'code'],
		html: CUSTOM,
	},
	'feed/2-paket-5': {
		theme: 'cream',
		scene: 'chat',
		chat: 'paket',
		cy: 1025,
		zoom: 0.845,
		layout: 'cover',
		icons: ['whatsapp', 'circle-question'],
		html: `${title('Bingung pilih', 'yang mana?', true)}<p>Ceritakan kebutuhan bisnismu.<br>Tanya via WhatsApp, link di bio.</p>`,
	},
	'feed/3-cara-pesan-1': {
		theme: 'navy',
		scene: 'stairs',
		cy: 995,
		zoom: 0.783,
		layout: 'cover',
		icons: ['flag-checkered', 'arrow-pointer'],
		html: `${title('Dari pilih template', 'sampai siap tampil')}<p>Ada enam langkah. Geser untuk lihat alurnya.</p>`,
	},
	...Object.fromEntries(
		[
			['pick', 925, 0.855, ['palette', 'tag'], 'Tentukan paket dan desain yang paling cocok dengan bisnismu.'],
			['chat', 980, 0.865, ['whatsapp', 'globe'], 'Pilih domain dan add-on, lalu kirim pesanan lewat WhatsApp.'],
			['pay', 945, 0.927, ['shield-halved', 'receipt'], 'Kami cek domain dan total biaya, lalu kamu selesaikan pembayaran.'],
			['data', 925, 0.948, ['image', 'file-lines'], 'Kirim logo, teks, dan gambar. Kami sesuaikan template dengan brand kamu.'],
			['key', 975, 0.958, ['pen', 'key'], 'Terima website final beserta akses untuk mengelola kontennya.'],
			['live', 1005, 0.783, ['rocket', 'whatsapp'], 'Website dipublikasikan. Mau mulai? Tanya via WhatsApp, link di bio.'],
		].map(([scene, cy, zoom, icons, text], i) => [
			`feed/3-cara-pesan-${i + 2}`,
			{
				theme: 'navy',
				scene,
				chat: 'pesan',
				cy,
				zoom,
				layout: 'step',
				icons,
				html: step(i + 1, STEPS[i], text),
			},
		]),
	),
};

// Highlight "Cara Kerja": a road that swings between the two sides, one stop per step.
const TOP = 800;
const GAP = 122;
const [LEFT, RIGHT, BEND] = [150, 930, 44];
const road = STEPS.slice(1).reduce((path, _, i) => {
	const y = TOP + i * GAP;
	const middle = y + GAP / 2;
	const [from, to, way] = i % 2 ? [RIGHT, LEFT, -1] : [LEFT, RIGHT, 1];
	return `${path} V${middle - BEND} Q${from} ${middle} ${from + way * BEND} ${middle} H${to - way * BEND} Q${to} ${middle} ${to} ${middle + BEND} V${y + GAP}`;
}, `M${LEFT} ${TOP}`);
const card = (kind, name, price, text) => `<div class="card ${kind}"><b>${name}</b><strong>${price}</strong><p>${text}</p></div>`;
const bubble = (kind, label, value) => `<div class="bubble ${kind}"><b>${label}</b><span>${value}</span></div>`;

// One story per highlight. Each has its own composition and text alignment.
const highlights = {
	'sorotan/paket': {
		story: true,
		theme: 'navy',
		style: 'centered',
		scene: 'box',
		cy: 1880,
		zoom: 0.66,
		icons: ['tag', 'gift'],
		iconSpots: [
			[60, 300, 170, -16, 9],
			[850, 330, 150, 16, 8],
		],
		html: `${title('Pilih Paket', 'Sesuai Kebutuhan')}<div class="cards">${card('starter', 'Starter', PRICE.starter, `1 halaman, 1 email bisnis, 1 kali revisi<br>Selesai dalam ${TIME.starter}`)}${card('business', 'Business', PRICE.business, `Hingga 5 halaman, 3 email bisnis, 2 kali revisi<br>Selesai dalam ${TIME.business}`)}${card('custom', 'Custom', 'Sesuai Proyek', 'Desain, halaman, dan fitur fleksibel<br>Konsultasi awal gratis')}</div><p class="fine">Starter dan Business termasuk domain & hosting tahun pertama.<br>Estimasi sejak data lengkap dan pembayaran diterima.</p>`,
	},
	'sorotan/cara-kerja': {
		story: true,
		theme: 'cream',
		scene: 'live',
		cy: 1800,
		zoom: 0.47,
		icons: ['flag-checkered', 'arrow-pointer'],
		iconSpots: [
			[850, 300, 170, 14, 8],
			[60, 1560, 120, -14, 8],
		],
		html: `${title('Enam Langkah', 'Sampai Siap Tampil')}<p>Starter ${TIME.starter}, Business ${TIME.business},<br>sejak data lengkap dan pembayaran diterima.</p>`,
		overlay: `<svg class="road" width="1080" height="1920" fill="none"><path d="${road}" stroke="#FF8A4C" stroke-width="34"/><path d="${road}" stroke="#fff" stroke-width="5" stroke-dasharray="20 18" stroke-linecap="round"/></svg>${STEPS.map((text, i) => `<div class="stop shape-${i % 3} ${i % 2 ? 'right' : ''}" style="top:${TOP + i * GAP - 39}px"><b>${i + 1}</b><span style="text-transform:capitalize">${text}</span></div>`).join('')}`,
	},
	'sorotan/kontak': {
		story: true,
		theme: 'orange',
		style: 'end',
		scene: 'solo',
		chat: 'umum',
		cy: 1690,
		zoom: 1.02,
		dx: -235,
		icons: ['whatsapp', 'envelope'],
		iconSpots: [
			[70, 300, 250, -14, 9],
			[880, 1500, 130, 14, 8],
		],
		html: `${title('Tanya Dulu', 'Juga Boleh')}<p>Ceritakan website yang kamu butuhkan,<br>kami bantu pilihkan paketnya.</p>`,
		overlay:
			bubble('whatsapp', 'WhatsApp', CONTACT.whatsapp) + bubble('email', 'Email', CONTACT.email) + bubble('site', 'Situs', CONTACT.site),
	},
};

const story = (theme, scene, cy, zoom, layout, icons, html, extra) => ({
	story: true,
	theme,
	scene,
	cy,
	zoom,
	layout,
	icons,
	html,
	...extra,
});
// Longer sets, one message per story, for daily use.
const daily = {
	'harian/paket-1': story(
		'cream',
		'box',
		1200,
		0.8,
		'story',
		['tag', 'gift'],
		`${title('Website Mulai', PRICE.starter)}<p>Harga jelas sejak awal.<br>Lihat isi tiap paketnya di Story berikutnya.</p>`,
		{
			iconSpots: [
				[790, 330, 250, 14, 9],
				[70, 830, 130, -16, 7],
			],
		},
	),
	'harian/paket-2': story('cream', 'one', 1335, 0.86, 'storyList', ['globe', 'envelope'], STARTER),
	'harian/paket-3': story('cream', 'five', 1335, 0.74, 'storyList', ['chart-simple', 'calendar-check'], BUSINESS),
	'harian/paket-4': story('cream', 'custom', 1360, 0.76, 'storyList', ['puzzle-piece', 'code'], CUSTOM),
	'harian/paket-5': story(
		'cream',
		'chat',
		1420,
		0.8,
		'story',
		['whatsapp', 'circle-question'],
		`${title('Bingung Pilih', 'Yang Mana?')}<p>Ceritakan kebutuhanmu, kami bantu pilihkan.</p>`,
		{ chat: 'paket' },
	),
	'harian/cara-kerja-1': story(
		'navy',
		'stairs',
		1390,
		0.78,
		'storyList',
		['flag-checkered', 'arrow-pointer'],
		title('Dari Pilih Template', 'Sampai Siap Tampil') + numbered(STEPS),
	),
	'harian/cara-kerja-2': story(
		'navy',
		'data',
		1240,
		0.98,
		'storyHeading',
		['image', 'file-lines'],
		title('Siapkan', 'Tiga Hal Ini', true) +
			list(['Logo bisnis atau brand-mu', 'Teks, seperti profil, layanan, dan kontak', 'Gambar atau foto yang mau ditampilkan']),
	),
	'harian/cara-kerja-3': story(
		'navy',
		'cal',
		1330,
		0.86,
		'storyHeading',
		['calendar-check', 'rocket'],
		`${title('Berapa Lama', 'Pengerjaannya?', true)}${rows([
			['Starter', TIME.starter],
			['Business', TIME.business],
		])}<p>Dihitung sejak data lengkap<br>dan pembayaran diterima.</p>`,
	),
	'harian/cara-kerja-4': story(
		'navy',
		'live',
		1330,
		0.78,
		'storyHeading',
		['key', 'rocket'],
		title('Yang Kamu', 'Terima di Akhir', true) +
			list(['Website yang siap tampil', 'Akses untuk mengedit konten', 'Panduan penggunaan website', 'Garansi teknis sesuai paket']),
	),
	'harian/kontak-1': story(
		'orange',
		'chat',
		1420,
		0.8,
		'story',
		['whatsapp', 'comment-dots'],
		`${title('Tanya Dulu', 'Juga Boleh')}<p>Hubungi kami via WhatsApp.</p>`,
		{ chat: 'umum' },
	),
	'harian/kontak-2': story(
		'orange',
		'hero',
		1300,
		0.82,
		'storyHeading',
		['globe', 'envelope'],
		title('Temukan Kami', 'di Sini', true) +
			rows([
				['Situs', CONTACT.site],
				['Email', CONTACT.email],
				['Instagram', '@prasetyawebworks'],
			]),
		{ ownSite: true },
	),
	'harian/kontak-3': story(
		'orange',
		'mail',
		1280,
		0.88,
		'storyHeading',
		['pen', 'comment-dots'],
		`${title('Biar Kami', 'Cepat Paham', true)}<p>Sertakan ini di pesan pertamamu:</p>${list(['Website-nya untuk apa', 'Paket yang kamu minati', 'Contoh template yang kamu suka'])}`,
	),
};

export const SLIDES = { ...feed, ...highlights, ...daily };

/** Every fact on the images that the site also states. */
export const FACTS = [
	...Object.values(PRICE),
	...Object.values(TIME),
	CONTACT.email,
	CONTACT.whatsapp.replace(/\D/g, '').replace(/^0/, '62'),
	...STEPS,
];
