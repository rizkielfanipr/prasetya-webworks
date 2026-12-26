// Highlight covers: icons made of the logo's tile shapes, drawn in a 480×480 box in the middle.
const O = '#FF5100',
	N = '#0F172A',
	S = '#FF9A62',
	PAGE = '#FFF1E8';
const ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#ball)"/>`;
const ICONS = {
	'sampul/paket': `<rect x="0" y="40" width="480" height="120" rx="36" fill="${N}"/><path d="M36 184H444V384A56 56 0 0 1 388 440H92A56 56 0 0 1 36 384Z" fill="${S}"/>${ball(240, 312, 68)}`,
	'sampul/template': `<rect y="20" width="480" height="116" rx="36" fill="${N}"/><rect y="160" width="228" height="300" rx="44" fill="${O}"/><path d="M252 160H480A150 150 0 0 1 330 310H252Z" fill="${S}"/>${ball(406, 386, 74)}`,
	'sampul/cara-kerja': `<path d="M0 340H144V470H44A44 44 0 0 1 0 426Z" fill="${S}"/><rect x="168" y="250" width="144" height="220" fill="${O}"/><path d="M336 160H480V426A44 44 0 0 1 436 470H336Z" fill="${N}"/>${ball(408, 72, 64)}`,
	'sampul/edukasi': `<path d="M0 190H88A140 140 0 0 1 228 330V460H60A60 60 0 0 1 0 400Z" fill="${O}"/><path d="M480 190H392A140 140 0 0 0 252 330V460H420A60 60 0 0 0 480 400Z" fill="${N}"/>${ball(240, 96, 76)}`,
	'sampul/tanya-jawab': `<path d="M116 126A124 124 0 1 1 240 250V344" fill="none" stroke="${N}" stroke-width="84"/>${ball(240, 434, 56)}`,
	'sampul/kontak': `<path d="M130 20H350A130 130 0 0 1 480 150V230A130 130 0 0 1 350 360H140L0 470V150A130 130 0 0 1 130 20Z" fill="${N}"/><circle cx="130" cy="190" r="36" fill="${S}"/><circle cx="240" cy="190" r="36" fill="#fff"/>${ball(350, 190, 36)}`,
};
const svg = (icon) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs><radialGradient id="ball" cx=".36" cy=".3" r=".75"><stop stop-color="#FFB48A"/><stop offset=".42" stop-color="${O}"/><stop offset="1" stop-color="#B83900"/></radialGradient></defs><rect width="1080" height="1920" fill="${PAGE}"/><g transform="translate(300 720)">${icon}</g></svg>`;
export const COVERS = Object.fromEntries(Object.entries(ICONS).map(([id, icon]) => [id, svg(icon)]));
