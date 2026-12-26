import gsap from 'gsap';
import { prefersReducedMotion } from './motion';

/**
 * First hero slide: a floor of logo tiles is laid, then a few tiles at a time make a quarter turn, so the pattern keeps
 * changing slowly. The mouse turns tiles too. Returns `play` and `stop` for when the slide comes up and leaves.
 */
export function initHeroFloor(root: HTMLElement) {
	if (prefersReducedMotion()) return { play: () => {}, stop: () => {} };

	const tiles = Array.from(root.querySelectorAll<HTMLElement>('[data-floor-tile]'));
	const turn = (targets: HTMLElement | HTMLElement[]) =>
		gsap.to(targets, { rotate: '+=90', duration: 0.9, ease: 'power3.inOut', stagger: 0.12 });
	const drift = gsap
		.timeline({ repeat: -1, repeatDelay: 1.4, paused: true })
		.call(() => void turn(gsap.utils.shuffle(tiles.filter((tile) => !gsap.isTweening(tile))).slice(0, 5)));

	tiles.forEach((tile) =>
		tile.addEventListener('pointerenter', (event) => {
			if (event.pointerType === 'mouse' && !gsap.isTweening(tile)) turn(tile);
		}),
	);

	return {
		play: () => {
			gsap.killTweensOf(tiles);
			gsap.fromTo(
				tiles,
				{ scale: 0, rotate: -90 },
				{
					scale: 1,
					rotate: 0,
					duration: 0.7,
					ease: 'expo.out',
					delay: (_, tile: HTMLElement) => 0.1 + (Number(tile.dataset.column) + Number(tile.dataset.row)) * 0.045,
				},
			);
			root.removeAttribute('data-motion');
			drift.restart(true).delay(2);
		},
		stop: () => drift.pause(),
	};
}
