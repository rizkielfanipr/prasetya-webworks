// 3D objects and scenes. Units are arbitrary; the ground is y = 0 and the camera looks from the front, slightly above.
// Colour keys: o orange, n navy, p peach, c cream, w white, a accent, d dark.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = { o: '#FF5C08', n: '#1B2742', p: '#FF9A62', c: '#FFF1E8', w: '#FFFFFF', a: '#FFE2CF', d: '#0F172A' };
let slide, ENV;
const img = {};
const mat = (c, r = 0.42) => new T.MeshPhysicalMaterial({ color: C[c] || c, roughness: r, clearcoat: 0.35, clearcoatRoughness: 0.35 });
const mesh = (g, c, x = 0, y = 0, z = 0) => {
	const m = new T.Mesh(g, typeof c === 'string' ? mat(c) : c);
	m.position.set(x, y, z);
	m.castShadow = m.receiveShadow = true;
	return m;
};
const G = (...k) => {
	const g = new T.Group();
	if (k.length) g.add(...k);
	return g;
};
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => {
	const g = G(o);
	g.position.set(x, y, z);
	g.rotation.set(rx, ry, rz, 'YXZ');
	return g;
};
const box = (w, h, d, c, r = 0.12) => mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c);
const ball = (r, c = 'o') => mesh(new T.SphereGeometry(r, 64, 48), mat(c, 0.25));
const cyl = (r, h, c) => {
	const b = 0.06,
		p = [
			[0, -h / 2],
			[r - b, -h / 2],
			[r, -h / 2 + b],
			[r, h / 2 - b],
			[r - b, h / 2],
			[0, h / 2],
		].map((q) => new T.Vector2(...q));
	return mesh(new T.LatheGeometry(p, 96), c);
};
function outline(k, w, h, r) {
	const p = new T.Shape(),
		a = w / 2,
		b = h / 2;
	if (k === 'half') {
		p.moveTo(-a, -b);
		p.lineTo(0, -b);
		p.absarc(0, 0, b, -Math.PI / 2, Math.PI / 2);
		p.lineTo(-a, b);
		p.closePath();
	} else if (k === 'quarter') {
		p.moveTo(-a, b);
		p.lineTo(-a, -b);
		p.absarc(-a, b, w, -Math.PI / 2, 0);
		p.closePath();
	} else {
		p.moveTo(-a + r, -b);
		p.lineTo(a - r, -b);
		p.absarc(a - r, -b + r, r, -Math.PI / 2, 0);
		p.lineTo(a, b - r);
		p.absarc(a - r, b - r, r, 0, Math.PI / 2);
		p.lineTo(-a + r, b);
		p.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI);
		p.lineTo(-a, -b + r);
		p.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
	}
	return p;
}
const solid = (sh, d, c, b = 0.05) => {
	const g = new T.ExtrudeGeometry(sh, {
		depth: d - 2 * b,
		bevelSize: b,
		bevelThickness: b,
		bevelOffset: -b,
		bevelSegments: 5,
		curveSegments: 48,
	});
	g.translate(0, 0, -d / 2 + b);
	return mesh(g, c);
};
const tile = (k, c, z = 1, d = 0.4) => solid(outline(k, z, z, z * 0.24), d, c);
function face(w, h, r, map, color) {
	const g = new T.ShapeGeometry(outline('sq', w, h, r), 24),
		p = g.attributes.position,
		u = g.attributes.uv;
	for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
	const m = new T.Mesh(
		g,
		new T.MeshStandardMaterial({ map, color: map ? '#fff' : C[color] || color, roughness: 0.75, envMapIntensity: 0.6 }),
	);
	m.receiveShadow = true;
	return m;
}
const tex = (c) => {
	const t = new T.CanvasTexture(c);
	t.colorSpace = T.SRGBColorSpace;
	t.anisotropy = 16;
	return t;
};
const shot = (id, bar) => {
	const c = document.createElement('canvas');
	c.width = 1280;
	c.height = bar ? 880 : 800;
	const x = c.getContext('2d');
	x.imageSmoothingQuality = 'high';
	if (bar) {
		x.fillStyle = C.d;
		x.fillRect(0, 0, 1280, 80);
		[C.o, C.p, C.w].forEach((k, i) => {
			x.fillStyle = k;
			x.beginPath();
			x.arc(48 + i * 44, 40, 13, 0, 7);
			x.fill();
		});
	}
	x.drawImage(img[id], 0, bar ? 80 : 0, 1280, 800);
	return tex(c);
};
const browser = (id, w = 3.2, c = 'w') => {
	const h = w * 0.6875,
		f = face(w - 0.14, h - 0.14, 0.12, shot(id, 1));
	f.position.z = 0.106;
	return at(G(box(w, h, 0.2, c, 0.1), f), 0, h / 2, 0);
};
const metal = (c, r = 0.34, m = 0.75) =>
	new T.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m, envMap: ENV, envMapIntensity: 1 });
const slab = (w, h, d, r, m, b = 0.03) => solid(outline('sq', w, h, r), d, m, b);
const flat = (o, y, z = 0, x = 0) => {
	o.rotation.x = -Math.PI / 2;
	o.position.set(x, y, z);
	return o;
};
const lit = (w, h, r, map) => {
	const f = face(w, h, r, map);
	f.material = new T.MeshBasicMaterial({ map, toneMapped: false });
	f.receiveShadow = false;
	return f;
};
const cv = (w, h, fn) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	fn(c.getContext('2d'), w, h);
	return tex(c);
};
const gloss = (x, w, h, a = 0.13) => {
	const g = x.createLinearGradient(w * 0.45, 0, w, h * 0.75);
	g.addColorStop(0, 'rgba(255,255,255,0)');
	g.addColorStop(0.35, `rgba(255,255,255,${a * 0.35})`);
	g.addColorStop(0.36, `rgba(255,255,255,${a})`);
	g.addColorStop(1, 'rgba(255,255,255,0)');
	x.fillStyle = g;
	x.fillRect(0, 0, w, h);
};
// keyboard rows: [legend, width in key units]
const ROWS = [
	[['esc', 1.5], ...'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12'.split(' ').map((k) => [k, 1]), ['', 1]],
	[...'` 1 2 3 4 5 6 7 8 9 0 - ='.split(' ').map((k) => [k, 1]), ['delete', 1.5]],
	[['tab', 1.5], ...'Q W E R T Y U I O P [ ] \\'.split(' ').map((k) => [k, 1])],
	[['caps', 1.8], ..."A S D F G H J K L ; '".split(' ').map((k) => [k, 1]), ['return', 1.7]],
	[['shift', 2.3], ...'Z X C V B N M , . /'.split(' ').map((k) => [k, 1]), ['shift', 2.2]],
	[
		['fn', 1],
		['ctrl', 1],
		['opt', 1],
		['cmd', 1.3],
		['', 5.2],
		['cmd', 1.3],
		['opt', 1],
		['◀', 0.9],
		['▲▼', 0.9],
		['▶', 0.9],
	],
];
function laptop() {
	const al = metal('#aeb3bb', 0.36, 0.8),
		W0 = 4.4,
		D = 3.04,
		g = G();
	const base = flat(slab(W0, D, 0.13, 0.2, al, 0.035), 0.1);
	g.add(base);
	const top = 0.166;
	g.add(flat(face(3.72, 1.42, 0.07, null, '#0a0c11'), top + 0.002, -0.5));
	const kw = 3.66,
		kh = 1.36,
		key = metal('#15171d', 0.55, 0.1);
	ROWS.forEach((r, ri) => {
		const hh = kh / 6,
			y0 = -0.5 - kh / 2 + hh * (ri + 0.5),
			tot = r.reduce((a, k) => a + k[1], 0);
		let x = -kw / 2;
		r.forEach(([, u]) => {
			const w = (u / tot) * kw,
				b = box(w - 0.035, 0.05, hh - 0.035, key, 0.02);
			b.position.set(x + w / 2, top + 0.012, y0);
			g.add(b);
			x += w;
		});
	});
	const leg = cv(2928, 1088, (x, w, h) => {
		x.fillStyle = '#e9ecf2';
		x.textAlign = 'center';
		x.textBaseline = 'middle';
		ROWS.forEach((r, ri) => {
			const tot = r.reduce((a, k) => a + k[1], 0);
			let p = 0;
			r.forEach(([l, u]) => {
				const q = (u / tot) * w;
				x.font = `500 ${l.length > 1 ? 36 : 66}px Jakarta`;
				x.fillText(l, p + q / 2, (h / 6) * (ri + 0.52));
				p += q;
			});
		});
	});
	const lp = face(kw, kh, 0.01, leg);
	lp.material.transparent = true;
	g.add(flat(lp, top + 0.0395, -0.5));
	// speaker grilles, trackpad, opening notch
	const dots = cv(120, 1000, (x) => {
		x.fillStyle = '#5b5f68';
		for (let a = 0; a < 7; a++)
			for (let b = 0; b < 62; b++) {
				x.beginPath();
				x.arc(12 + a * 16, 8 + b * 16, 3.6, 0, 7);
				x.fill();
			}
	});
	[-2.03, 2.03].forEach((x) => {
		const f = face(0.17, 1.4, 0.01, dots);
		f.material.transparent = true;
		g.add(flat(f, top + 0.002, -0.5, x));
	});
	g.add(flat(face(1.66, 0.98, 0.07, null, '#7d828b'), top + 0.002, 0.86));
	const tp = face(1.64, 0.96, 0.065, null, '#c9ccd2');
	tp.material = metal('#a9aeb6', 0.42, 0.8);
	g.add(flat(tp, top + 0.004, 0.86));
	const lip = box(0.62, 0.03, 0.05, metal('#9a9ea7'), 0.012);
	lip.position.set(0, top - 0.008, D / 2 - 0.02);
	g.add(lip);
	const hinge = mesh(new T.CylinderGeometry(0.055, 0.055, 3.7, 24), metal('#2a2d34', 0.5, 0.4));
	hinge.rotation.z = Math.PI / 2;
	hinge.position.set(0, top + 0.01, -D / 2 + 0.07);
	g.add(hinge);
	const lid = slab(W0, 2.92, 0.075, 0.17, al, 0.03);
	lid.position.y = 1.46;
	const glass = face(4.35, 2.87, 0.15, null, '#07080b');
	glass.position.set(0, 1.46, 0.0385);
	const map = cv(2560, 1600, (x, w, h) => {
		x.imageSmoothingQuality = 'high';
		x.drawImage(img[slide.ownSite ? 'site-desktop' : 'template-desktop'], 0, 0, w, h);
		gloss(x, w, h);
	});
	const sw = 4.2,
		sc = lit(sw, sw / 1.6, 0.07, map);
	sc.position.set(0, 1.5, 0.041);
	const cam = mesh(new T.CircleGeometry(0.018, 24), new T.MeshBasicMaterial({ color: '#26304a' }), 0, 2.845, 0.0415);
	cam.castShadow = false;
	return G(g, at(G(lid, glass, sc, cam), 0, top + 0.02, -D / 2 + 0.07, 0, -0.24));
}
const chatUI = (x, w, h, msgs) => {
	x.fillStyle = '#FFF6EE';
	x.fillRect(0, 0, w, h);
	x.fillStyle = '#FF5100';
	x.fillRect(0, 0, w, 400);
	x.fillStyle = '#fff';
	x.beginPath();
	x.arc(190, 285, 66, 0, 7);
	x.fill();
	x.drawImage(img.logo, 150, 245, 80, 80);
	x.fillStyle = '#fff';
	x.font = '700 54px Jakarta';
	x.fillText('Prasetya Webworks', 290, 304);
	x.lineWidth = 11;
	x.lineCap = x.lineJoin = 'round';
	x.strokeStyle = '#fff';
	x.beginPath();
	x.moveTo(82, 255);
	x.lineTo(52, 285);
	x.lineTo(82, 315);
	x.stroke();
	let y = 480;
	x.font = '500 57px Jakarta';
	msgs.forEach(([me, t]) => {
		const lines = [];
		let l = '';
		t.split(' ').forEach((q) => {
			if (x.measureText(l + q).width > 740) {
				lines.push(l.trim());
				l = '';
			}
			l += q + ' ';
		});
		lines.push(l.trim());
		const bw = Math.max(...lines.map((v) => x.measureText(v).width)) + 90,
			bh = lines.length * 78 + 64,
			X = me ? w - bw - 50 : 50;
		x.fillStyle = me ? '#FFD3B8' : '#fff';
		x.beginPath();
		x.roundRect(X, y, bw, bh, me ? [46, 46, 10, 46] : [46, 46, 46, 10]);
		x.fill();
		x.fillStyle = '#0F172A';
		lines.forEach((v, i) => x.fillText(v, X + 45, y + 88 + i * 78));
		y += bh + 44;
	});
	x.fillStyle = '#fff';
	x.beginPath();
	x.roundRect(45, h - 250, w - 240, 130, 65);
	x.fill();
	x.fillStyle = '#8a8f9b';
	x.font = '500 50px Jakarta';
	x.fillText('Tulis pesan', 105, h - 167);
	x.fillStyle = '#FF5100';
	x.beginPath();
	x.arc(w - 110, h - 185, 66, 0, 7);
	x.fill();
	x.fillStyle = '#fff';
	x.beginPath();
	x.moveTo(w - 138, h - 218);
	x.lineTo(w - 74, h - 185);
	x.lineTo(w - 138, h - 152);
	x.lineTo(w - 126, h - 185);
	x.closePath();
	x.fill();
};
const CHAT = {
	umum: [
		[1, 'Halo, saya mau tanya soal pembuatan website'],
		[0, 'Halo! Boleh, websitenya untuk apa?'],
		[1, 'Untuk profil usaha saya'],
		[0, 'Siap, kami bantu pilihkan paket dan templatenya ya'],
	],
	paket: [
		[1, 'Halo, saya bingung pilih paket yang mana'],
		[0, 'Halo! Boleh ceritakan dulu kebutuhan bisnismu?'],
		[1, 'Untuk katering, cukup 1 halaman saja'],
		[0, 'Kalau begitu Paket Starter sudah cukup'],
	],
	pesan: [
		[1, 'Halo, saya mau pesan Paket Starter'],
		[0, 'Halo! Sudah pilih templatenya?'],
		[1, 'Sudah, saya mau template Dapur Selaras'],
		[0, 'Siap, kami cek ketersediaan domainnya dulu ya'],
	],
};
// kind: 'site' shows the mobile page, 'chat' shows CHAT[slide.chat]
function phone(kind) {
	const w = 1.94,
		h = 4.06,
		fr = metal('#4a4e57', 0.28, 0.9),
		g = G(slab(w, h, 0.2, 0.31, fr, 0.035));
	const gl = face(w - 0.055, h - 0.055, 0.285, null, '#050609');
	gl.position.z = 0.1015;
	g.add(gl);
	const map = cv(1170, 2532, (x, W1, H1) => {
		x.imageSmoothingQuality = 'high';
		if (kind === 'site') {
			x.fillStyle = slide.ownSite ? '#0F172A' : '#FEECDD';
			x.fillRect(0, 0, W1, H1);
			x.drawImage(img[slide.ownSite ? 'site-mobile' : 'template-mobile'], 0, 150);
		} else chatUI(x, W1, H1, CHAT[slide.chat]);
		const ink = kind === 'site' && !slide.ownSite ? '#24140d' : '#fff';
		x.fillStyle = ink;
		x.font = '600 50px Jakarta';
		x.fillText('09.41', 105, 112);
		[16, 26, 36, 46].forEach((q, i) => {
			x.beginPath();
			x.roundRect(850 + i * 20, 112 - q, 13, q, 3);
			x.fill();
		});
		x.lineWidth = 5;
		x.strokeStyle = ink;
		x.beginPath();
		x.roundRect(965, 68, 90, 44, 13);
		x.stroke();
		x.beginPath();
		x.roundRect(974, 77, 62, 26, 6);
		x.fill();
		x.fillStyle = '#000';
		x.beginPath();
		x.roundRect(W1 / 2 - 170, 42, 340, 98, 49);
		x.fill();
		x.fillStyle = '#141c30';
		x.beginPath();
		x.arc(W1 / 2 + 112, 91, 22, 0, 7);
		x.fill();
		x.fillStyle = kind === 'site' ? '#24140d' : '#0F172A';
		x.beginPath();
		x.roundRect(W1 / 2 - 190, H1 - 42, 380, 14, 7);
		x.fill();
		gloss(x, W1, H1, 0.16);
	});
	const sc = lit(w - 0.13, h - 0.13, 0.25, map);
	sc.position.z = 0.103;
	g.add(sc);
	[
		[1, 0.75, 0.62],
		[-1, 1.12, 0.2],
		[-1, 0.72, 0.36],
		[-1, 0.26, 0.36],
	].forEach(([d, y, l]) => {
		const b = box(0.03, l, 0.07, fr, 0.013);
		b.position.set(d * (w / 2 + 0.006), y, 0);
		g.add(b);
	});
	return at(g, 0, h / 2, 0);
}
const bubble = (w, h, c, dir = -1) => {
	const p = outline('sq', w, h, h * 0.36),
		b = solid(p, 0.28, c),
		t = new T.Shape();
	t.moveTo(dir * w * 0.42, -h * 0.1);
	t.lineTo(dir * w * 0.5, -h * 0.82);
	t.lineTo(dir * w * 0.05, -h * 0.42);
	t.closePath();
	return G(b, solid(t, 0.26, c, 0.03));
};
const check = (z, c) => {
	const p = new T.Shape();
	[
		[-0.5, 0.02],
		[-0.32, 0.2],
		[-0.12, 0],
		[0.34, 0.46],
		[0.52, 0.28],
		[-0.12, -0.36],
	].forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0] * z, q[1] * z));
	p.closePath();
	return solid(p, 0.16, c, 0.03);
};
const coin = (r, c, c2) => {
	const g = cyl(r, 0.3, c);
	g.rotation.x = Math.PI / 2;
	const k = check(r * 1.15, c2);
	k.position.set(0, -r * 0.05, 0.18);
	return at(G(g, k), 0, r, 0);
};
const doc = () => {
	const g = G(box(1.7, 2.2, 0.12, 'w', 0.06));
	[
		[0.72, 1.1, 'o'],
		[0.35, 1.3, 'a'],
		[0.1, 1.3, 'a'],
		[-0.15, 1.3, 'a'],
		[-0.4, 0.8, 'a'],
	].forEach(([y, w, c]) => {
		const b = box(w, 0.13, 0.06, c, 0.03);
		b.position.set(-0.65 + w / 2, y, 0.07);
		g.add(b);
	});
	return at(g, 0, 1.1, 0);
};
const photo = () => {
	const g = G(box(2.1, 1.7, 0.14, 'w', 0.07)),
		f = face(1.86, 1.46, 0.08, null, 'a');
	f.position.z = 0.073;
	g.add(f);
	const m = new T.Shape();
	m.moveTo(-0.9, -0.7);
	m.lineTo(-0.25, 0.25);
	m.lineTo(0.1, -0.15);
	m.lineTo(0.4, 0.12);
	m.lineTo(0.9, -0.7);
	m.closePath();
	const k = solid(m, 0.1, 'n', 0.02);
	k.position.z = 0.11;
	const b = ball(0.17);
	b.position.set(0.52, 0.42, 0.12);
	g.add(k, b);
	return at(g, 0, 0.85, 0);
};
const key = () => {
	const h = mesh(new T.TorusGeometry(0.8, 0.25, 32, 96), 'o'),
		r = box(2.7, 0.42, 0.42, 'o', 0.18);
	r.position.x = 2.05;
	const a = box(0.34, 0.75, 0.38, 'o', 0.12);
	a.position.set(2.45, -0.4, 0);
	const b = box(0.34, 0.95, 0.38, 'o', 0.12);
	b.position.set(3.05, -0.5, 0);
	return G(h, r, a, b);
};
const up = (o, z = 0.5) => at(o, 0, z, 0);
const SCENES = {
	hero: () => {
		const p = phone('site');
		p.scale.setScalar(0.7);
		p.position.y *= 0.7;
		return [
			at(laptop(), -0.35, 0, -0.25, -0.36),
			at(p, 2.12, 0.04, 2.0, -0.3, -0.16),
			at(up(tile('sq', 'n', 0.85), 0.425), -2.75, 0, 1.35, 0.35),
			at(up(tile('half', 'c', 0.8), 0.4), -2.95, 0, -1.25, 0.3),
			at(ball(0.34, 'n'), 0.45, 0.34, 2.35),
			at(ball(0.24, 'p'), -1.75, 0.24, 2.35),
		];
	},
	box: () => {
		const b = G();
		[
			[0, 1.35, 3.4, 0.2],
			[0, -1.35, 3.4, 0.2],
		].forEach(([x, z, w, d]) => {
			const q = box(w, 1.7, d, 'o', 0.08);
			q.position.set(x, 0.85, z);
			b.add(q);
		});
		[-1.6, 1.6].forEach((x) => {
			const q = box(0.2, 1.7, 2.8, 'o', 0.08);
			q.position.set(x, 0.85, 0);
			b.add(q);
		});
		const f = box(3.2, 0.2, 2.7, 'n');
		f.position.y = 0.1;
		b.add(f);
		const band = box(0.7, 1.2, 0.1, 'p', 0.05);
		band.position.set(0, 0.85, 1.46);
		b.add(band);
		b.add(
			at(browser('0257', 2.3), -0.25, 0.85, -0.75, 0.12, -0.08),
			at(tile('half', 'n', 1.15), -0.85, 1.75, 0.35, 0.3, 0, 0.12),
			at(tile('quarter', 'p', 1.15), 0.75, 1.75, 0.45, -0.25, 0, -0.12),
			at(ball(0.42), 0.05, 2.0, 0.75),
		);
		const lid = box(3.7, 0.32, 3, 'n', 0.1);
		return [at(b, -0.1, 0, 0, -0.42), at(lid, 2.2, 1.5, -1.5, -0.42, 0, 1.25), at(ball(0.3, 'p'), -2.4, 0.3, 1.7)];
	},
	one: () => [
		at(browser('0257', 4), 0, 0.24, 0, -0.3, -0.06),
		at(box(4.6, 0.24, 1.5, 'o'), 0, 0.12, 0, -0.3),
		at(ball(0.4, 'n'), 2.35, 0.4, 1.3),
		at(up(tile('quarter', 'p', 0.9), 0.45), -2.45, 0, 1.25, 0.4),
	],
	five: () => [
		...['0227', '0287', '0305', '0254', '0242'].map((t, i) => at(browser(t, 3.3), -1.5 + i * 0.72, 0.24, -1.75 + i * 0.8, -0.42, -0.05)),
		at(box(4.6, 0.24, 5, 'n'), 0, 0.12, -0.15, -0.42),
		at(ball(0.4), -2.5, 0.4, 1.7),
	],
	custom: () => {
		const q = [];
		const add = (o, x, y, z) => q.push(at(o, x, y, z));
		add(box(1.3, 1.3, 1.3, 'n', 0.2), -1.45, 0.65, -0.3);
		add(box(1.3, 1.3, 1.3, 'o', 0.2), 0, 0.65, -0.3);
		add(box(1.3, 1.3, 1.3, 'p', 0.2), 1.45, 0.65, -0.3);
		add(box(1.3, 1.3, 1.3, 'a', 0.2), -0.72, 1.98, -0.3);
		add(tile('half', 'n', 1.3, 1.3), 0.75, 1.98, -0.3);
		add(ball(0.5), -0.72, 3.13, -0.3);
		add(tile('quarter', 'o', 1.1, 0.6), 1.75, 0.55, 1.15);
		add(tile('sq', 'w', 1, 0.6), -1.7, 0.5, 1.2);
		add(ball(0.32, 'n'), 0.2, 0.32, 1.35);
		return [at(G(...q), 0, 0, 0, -0.4)];
	},
	solo: () => [
		at(phone('chat'), 0, 0.1, 0, 0.3, -0.14, 0.1),
		at(ball(0.42, 'n'), -1.35, 0.42, 1.5),
		at(ball(0.24, 'p'), 1.35, 0.24, 1.6),
		at(up(tile('half', 'c', 0.95), 0.475), 1.75, 0, -0.2, -0.35),
	],
	cal: () => {
		const g = G(box(3.3, 3, 0.36, 'w', 0.16)),
			h = box(3.34, 0.72, 0.42, 'o', 0.14);
		h.position.y = 1.15;
		g.add(h);
		[-0.95, 0.95].forEach((x) => {
			const q = box(0.17, 0.62, 0.2, 'n', 0.08);
			q.position.set(x, 1.55, 0);
			g.add(q);
		});
		for (let i = 0; i < 15; i++) {
			const on = i >= 6 && i <= 8,
				b = box(0.42, 0.42, 0.12, on ? 'o' : 'a', 0.09);
			b.position.set(-1.16 + (i % 5) * 0.58, 0.42 - ((i / 5) | 0) * 0.6, 0.2);
			g.add(b);
		}
		const k = check(0.85, 'w');
		const c = cyl(0.72, 0.26, 'n');
		c.rotation.x = Math.PI / 2;
		k.position.set(0, -0.03, 0.16);
		return [
			at(G(g), -0.15, 1.55, 0, -0.32, -0.1),
			at(G(c, k), 1.75, 0.74, 1.15, -0.3),
			at(ball(0.34), -2.1, 0.34, 1.4),
			at(up(tile('quarter', 'p', 0.85), 0.425), 2.4, 0, -0.7, -0.3),
		];
	},
	mail: () => {
		const e = G(box(3.7, 2.45, 0.3, 'w', 0.12)),
			t = new T.Shape();
		t.moveTo(-1.72, 1.1);
		t.lineTo(1.72, 1.1);
		t.lineTo(0.16, -0.28);
		t.quadraticCurveTo(0, -0.4, -0.16, -0.28);
		t.closePath();
		const f = solid(t, 0.16, 'p', 0.05);
		f.position.z = 0.2;
		const l = G();
		[
			[-0.55, 1.1],
			[-0.8, 0.7],
		].forEach(([y, w]) => {
			const b = box(w, 0.13, 0.06, 'a', 0.03);
			b.position.set(-1.45 + w / 2, y, 0.17);
			l.add(b);
		});
		const b = ball(0.42);
		b.position.set(1.75, 1.15, 0.25);
		e.add(f, l, b);
		return [
			at(e, -0.05, 1.45, 0, -0.32, -0.14),
			at(up(tile('sq', 'n', 0.9), 0.45), -2.35, 0, 1.3, 0.35),
			at(up(tile('half', 'p', 0.9), 0.45), 2.3, 0, 1.2, -0.3),
			at(ball(0.3, 'n'), 0.9, 0.3, 1.9),
		];
	},
	chat: () => [
		at(phone('chat'), -0.2, 0.06, 0, -0.3, -0.12),
		at(bubble(1.9, 1.05, slide.theme === 'orange' ? 'n' : 'o'), 1.75, 2.75, 0.5, -0.25),
		at(
			G(
				bubble(1.5, 0.85, 'p', 1),
				...[
					[0.13, 1],
					[-0.13, 0.62],
				].map(([y, w]) => {
					const b = box(w, 0.11, 0.06, 'c', 0.03);
					b.position.set(-0.5 + w / 2, y, 0.15);
					return b;
				}),
			),
			-1.95,
			1.75,
			0.8,
			0.15,
		),
		...[-0.42, 0, 0.42].map((x) => at(ball(0.12, 'w'), 1.75 + x * 0.97, 2.75, 0.68 + x * 0.25)),
		at(ball(0.36, 'w'), 1.7, 0.36, 1.5),
		at(ball(0.24), -1.7, 0.24, 1.5),
	],
	stairs: () => {
		const q = [
			['p', 0.7],
			['o', 1.4],
			['w', 2.1],
			['p', 2.8],
		].map(([c, h], i) => at(box(1.2, h, 1.8, c, 0.1), -1.83 + i * 1.22, h / 2, 0));
		return [
			at(G(...q, at(ball(0.5), 1.83, 3.3, 0), at(ball(0.26, 'w'), -1.83, 0.96, 0.2)), 0, 0, 0, -0.42),
			at(up(tile('quarter', 'o', 0.9), 0.45), -2.3, 0, 1.9, 0.3),
		];
	},
	pick: () => [
		at(browser('0287', 2.7), -1.75, 0, -0.9, 0.3, -0.06),
		at(browser('0305', 2.7), 1.75, 0, -1.1, -0.4, -0.06),
		at(box(3.7, 0.4, 1.5, 'o'), 0, 0.2, 0.75, -0.08),
		at(browser('0257', 3.1), 0, 0.4, 0.75, -0.08, -0.06),
		at(ball(0.34, 'p'), 2.3, 0.34, 1.5),
	],
	pay: () => {
		const card = G(box(3.4, 2.15, 0.16, 'o', 0.08)),
			st = box(3.36, 0.4, 0.05, 'd', 0.02);
		st.position.set(0, 0.55, 0.08);
		const ch = box(0.55, 0.42, 0.08, 'a', 0.04);
		ch.position.set(-1.15, -0.2, 0.08);
		const l = box(1.2, 0.13, 0.05, 'a', 0.02);
		l.position.set(-0.82, -0.72, 0.08);
		card.add(st, ch, l);
		return [
			at(card, -0.35, 1.45, -0.4, -0.3, -0.16, 0.16),
			at(coin(0.85, 'w', 'o'), 1.6, 0, 0.75, -0.3),
			at(cyl(0.62, 0.24, 'p'), -1.9, 0.12, 1.3),
			at(cyl(0.62, 0.24, 'w'), -1.84, 0.36, 1.3),
			at(cyl(0.62, 0.24, 'p'), -1.92, 0.6, 1.27),
		];
	},
	data: () => [
		at(doc(), -1.75, 0, -0.5, 0.25, -0.08),
		at(photo(), 1.55, 0, -0.7, -0.35, -0.08),
		at(box(2.6, 0.5, 1.6, 'o'), 0, 0.25, 0.95, -0.1),
		at(up(tile('sq', 'w', 0.95), 0.475), -0.6, 0.5, 0.95, -0.1),
		at(up(tile('half', 'p', 0.95), 0.475), 0.45, 0.5, 0.95, -0.1),
		at(ball(0.3), 1.9, 0.3, 1.55),
	],
	key: () => [
		at(key(), -1.35, 2.05, 0.1, -0.25, -0.05, -0.25),
		at(box(3.7, 0.55, 1.9, 'w', 0.14), 0.1, 0.275, 0, -0.25),
		at(up(tile('half', 'p', 0.95), 0.475), -2.4, 0, 1.4, 0.35),
		at(ball(0.36, 'w'), 2.4, 0.36, 1.3),
	],
	live: () => [
		at(cyl(2.9, 0.3, 'o'), 0, 0.15, 0),
		at(cyl(2.5, 0.26, 'p'), 0, 0.43, 0),
		at(laptop(), 0, 0.56, 0.05, -0.3),
		at(ball(0.38), 2.55, 0.68, 1.0),
		at(up(tile('quarter', 'w', 0.8), 0.4), -2.95, 0, 1.75, 0.4),
	],
};

const load = async (name, src) => {
	const i = new Image();
	i.src = src;
	await i.decode();
	img[name] = i;
};

/** Builds the objects of one slide. `environment` lights the metal of the laptop and phone. */
export async function buildScene(current, environment) {
	slide = current;
	ENV = environment;
	await Promise.all([
		...['0227', '0242', '0254', '0257', '0287', '0305'].map((c) => load(c, `/public/images/templates/${c}.webp`)),
		...['template-desktop', 'template-mobile', 'site-desktop', 'site-mobile'].map((n) => load(n, `screens/${n}.webp`)),
		load('logo', 'screens/logo-mark.svg'),
		...[500, 600, 700].map((w) => document.fonts.load(`${w} 40px Jakarta`)),
	]);
	return SCENES[slide.scene]();
}
