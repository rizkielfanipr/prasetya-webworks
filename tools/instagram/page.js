// Composes one slide in the browser: gradient, floor pattern, blurred icons, 3D art and text.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildScene } from './models.js';
import { SLIDES } from './slides.js';

const id = new URLSearchParams(location.search).get('id');
const slide = SLIDES[id];
const W = 1080;
const H = slide.story ? 1920 : 1350;
const SAMPLES = 96;

const THEMES = {
	cream: {
		page: '#FFFAF4',
		pattern: 'rgba(255,106,30,.17)',
		shadow: ['#5a2a10', 0.5],
		glow: ['#FF7A33', '#FFB48A'],
		gradient: 'linear-gradient(#FFFAF4 34%,#FFE6D6 62%,#FFC7A3)',
	},
	navy: {
		page: '#0F172A',
		pattern: 'rgba(255,190,150,.10)',
		shadow: ['#02050d', 0.72],
		glow: ['#FF5100', '#B83900'],
		gradient: 'linear-gradient(#0F172A 40%,#1B1D35 62%,#4A2030)',
	},
	orange: {
		page: '#FFFAF4',
		pattern: 'rgba(255,255,255,.24)',
		shadow: ['#7a2200', 0.72],
		glow: null,
		gradient: 'linear-gradient(168deg,#FFFAF4 22%,#FFE2CF 36%,#FF9A62 53%,#FF5100 74%)',
	},
};
const theme = THEMES[slide.theme];

// [left, top, size, rotation, blur] of the two icons, kept clear of the text of each layout.
const ICON_SPOTS = {
	cover: [
		[800, 120, 240, 14, 9],
		[60, 600, 130, -16, 7],
	],
	package: [
		[790, 330, 250, 14, 9],
		[905, 90, 120, -16, 6],
	],
	step: [
		[800, 395, 230, 14, 8],
		[905, 64, 120, -14, 6],
	],
	story: [
		[790, 330, 250, 14, 9],
		[70, 900, 130, -16, 7],
	],
	storyList: [
		[800, 600, 230, 14, 9],
		[850, 262, 130, -16, 6],
	],
	storyHeading: [
		[800, 395, 200, 14, 8],
		[905, 735, 120, -16, 6],
	],
};

const element = (name) => document.getElementById(name);

function camera() {
	const cam = new T.PerspectiveCamera((2 * Math.atan((Math.tan((12 * Math.PI) / 180) * H) / 1350) * 180) / Math.PI, W / H, 0.1, 300);
	cam.position.set(0, 9.2, 14.2).multiplyScalar(1 / slide.zoom);
	cam.lookAt(0, 1.2, 0);
	// slide.cy is the pixel row where the scene's centre lands.
	const aim = (dx = 0, dy = 0) => cam.setViewOffset(W, H, dx - (slide.dx ?? 0), H / 2 - slide.cy + dy, W, H);
	return { cam, aim };
}

/** The site's hero tegel pattern (src/components/home/HeroFloorScene.astro), tone on tone. */
function patternTexture() {
	const N = 16;
	const U = 128;
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = N * U;
	const c = canvas.getContext('2d');
	c.fillStyle = theme.pattern;
	for (let row = 0; row < N; row++)
		for (let col = 0; col < N; col++) {
			const x = col * U;
			const y = row * U;
			const cell = (row % 2) * 2 + (col % 2);
			c.beginPath();
			if (((row >> 1) + (col >> 1)) % 2 === 0) {
				const cx = x + (col % 2 ? 0 : U);
				const cy = y + (row % 2 ? 0 : U);
				const start = [Math.PI, -Math.PI / 2, Math.PI / 2, 0][cell];
				c.moveTo(cx, cy);
				c.arc(cx, cy, U, start, start + Math.PI / 2);
			} else if (cell === 0) {
				c.rect(x, y, U / 2, U);
				c.arc(x + U / 2, y + U / 2, U / 2, -Math.PI / 2, Math.PI / 2);
			} else if (cell === 1) {
				c.rect(x, y, U, U);
				c.moveTo(x + U * 0.74, y + U / 2);
				c.arc(x + U / 2, y + U / 2, U * 0.24, 0, Math.PI * 2, true);
			} else if (cell === 2) {
				c.arc(x + U / 2, y + U / 2, U * 0.24, 0, 7);
			} else {
				c.roundRect(x + U * 0.14, y + U * 0.14, U * 0.72, U * 0.72, U * 0.17);
			}
			c.fill();
		}
	const texture = new T.CanvasTexture(canvas);
	texture.colorSpace = T.SRGBColorSpace;
	texture.anisotropy = 16;
	texture.wrapS = texture.wrapT = T.RepeatWrapping;
	texture.repeat.set(9, 9);
	return texture;
}

function drawFloor(renderer, cam) {
	const floor = new T.Mesh(
		new T.PlaneGeometry(174, 174),
		new T.MeshBasicMaterial({ map: patternTexture(), toneMapped: false, transparent: true }),
	);
	floor.rotation.set(-Math.PI / 2, 0, 0.42);
	const scene = new T.Scene();
	scene.add(floor);
	renderer.render(scene, cam);
	element('floor').getContext('2d').drawImage(renderer.domElement, 0, 0);
}

function light(scene, intensity) {
	const l = new T.DirectionalLight('#fff', intensity);
	l.castShadow = true;
	l.shadow.mapSize.set(1024, 1024);
	Object.assign(l.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
	l.shadow.bias = -0.0005;
	l.shadow.normalBias = 0.008;
	scene.add(l);
	return l;
}

function halton(index, base) {
	let fraction = 1;
	let value = 0;
	for (let i = index; i; i = Math.floor(i / base)) {
		fraction /= base;
		value += fraction * (i % base);
	}
	return value;
}

/** Averages many renders with moving lights and camera: soft shadows, ambient occlusion and smooth edges. */
async function drawArt(renderer, cam, aim) {
	const scene = new T.Scene();
	scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environmentIntensity = 0.34;
	scene.add(...(await buildScene(slide, scene.environment)));
	const ground = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: theme.shadow[0], opacity: theme.shadow[1] }));
	ground.rotation.x = -Math.PI / 2;
	ground.position.y = 0.035;
	ground.receiveShadow = true;
	scene.add(ground);
	const key = light(scene, 1.5);
	const dome = light(scene, 1.2);

	const copy = document.createElement('canvas');
	copy.width = W;
	copy.height = H;
	const context = copy.getContext('2d', { willReadFrequently: true });
	const sum = new Float32Array(W * H * 4);
	for (let i = 1; i <= SAMPLES; i++) {
		const [a, b, c, d] = [2, 3, 5, 7].map((base) => halton(i, base));
		aim(a - 0.5, b - 0.5);
		key.position.set(-7 + (a - 0.5) * 4, 13, 7 + (b - 0.5) * 4);
		const angle = c * Math.PI * 2;
		const reach = Math.sqrt(d) * 0.96;
		dome.position.set(Math.cos(angle) * reach * 16, Math.sqrt(1 - reach * reach) * 16, Math.sin(angle) * reach * 16);
		renderer.render(scene, cam);
		context.clearRect(0, 0, W, H);
		context.drawImage(renderer.domElement, 0, 0);
		const pixels = context.getImageData(0, 0, W, H).data;
		for (let j = 0; j < sum.length; j += 4) {
			const alpha = pixels[j + 3];
			sum[j] += pixels[j] * alpha;
			sum[j + 1] += pixels[j + 1] * alpha;
			sum[j + 2] += pixels[j + 2] * alpha;
			sum[j + 3] += alpha;
		}
	}
	const result = new ImageData(W, H);
	for (let j = 0; j < sum.length; j += 4) {
		const alpha = sum[j + 3] || 1;
		for (let k = 0; k < 3; k++) result.data[j + k] = sum[j + k] / alpha;
		result.data[j + 3] = sum[j + 3] / SAMPLES;
	}
	element('art').getContext('2d').putImageData(result, 0, 0);
}

/** One wide gradient per carousel: the glows sit on the slide borders, so it runs on when swiped. */
function drawGradient() {
	const series = (name) => name.replace(/-\d+$/, '');
	const slides = Object.keys(SLIDES).filter((name) => series(name) === series(id));
	const layers = [theme.gradient];
	if (theme.glow)
		for (let k = Math.ceil(slides.length / 2); k >= 0; k--) {
			const color = theme.glow[k % 2];
			const x = k * 2 * W + (k % 2 ? -120 : 60);
			layers.unshift(`radial-gradient(900px 640px at ${x}px ${H + 50}px,${color},${color}88 38%,${color}00)`);
		}
	Object.assign(element('grad').style, {
		width: `${slides.length * W}px`,
		left: `${-slides.indexOf(id) * W}px`,
		background: layers.join(','),
	});
	document.body.style.background = theme.page;
}

async function drawIcons() {
	const spots = slide.iconSpots ?? ICON_SPOTS[slide.layout];
	await Promise.all(
		slide.icons.map(async (name, k) => {
			const url = `/node_modules/@fortawesome/fontawesome-free/svgs/${name === 'whatsapp' ? 'brands' : 'solid'}/${name}.svg`;
			const [left, top, size, rotation, blur] = spots[k];
			const icon = document.createElement('div');
			icon.className = 'icon';
			icon.style.cssText = `left:${left}px;top:${top}px;width:${size}px;height:${size}px;filter:blur(${blur}px);transform:rotate(${rotation}deg)`;
			icon.innerHTML = `<i style="mask:url(${url}) center/contain no-repeat"></i>`;
			element('art').before(icon);
			if (!(await fetch(url)).ok) throw new Error(`Icon not found: ${name}`);
		}),
	);
}

async function draw() {
	document.body.classList.add(slide.theme, ...(slide.story ? ['story'] : []), ...(slide.style ? [slide.style] : []));
	for (const name of ['floor', 'art']) Object.assign(element(name), { width: W, height: H });
	if (slide.theme === 'navy') element('logo').src = '/public/images/prasetya-webworks-logo-white.svg';
	element('text').innerHTML = slide.html;
	document.body.insertAdjacentHTML('beforeend', slide.overlay ?? '');
	drawGradient();
	await drawIcons();

	const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
	renderer.setSize(W, H);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = T.PCFShadowMap;
	const { cam, aim } = camera();
	aim();
	drawFloor(renderer, cam);
	await drawArt(renderer, cam, aim);

	await document.fonts.ready;
	await element('logo').decode();
	// The icon masks have no load event.
	await new Promise((resolve) => setTimeout(resolve, 250));
	window.done = true;
}
draw().catch((error) => (window.failure = String(error.stack ?? error)));
