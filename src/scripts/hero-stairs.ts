import gsap from 'gsap';
import { prefersReducedMotion } from './motion';

/**
 * Third hero slide: the order steps rise as a staircase and the logo's dot climbs it to the finished website.
 * Returns `play`. The dot follows the `[data-stair-stop]` markers, so CSS alone decides the layout.
 */
export function initHeroStairs(root: HTMLElement) {
	const dot = root.querySelector<HTMLElement>('[data-stair-dot]')!;
	const stairs = Array.from(root.querySelectorAll<HTMLElement>('[data-stair]'));
	const stops = Array.from(root.querySelectorAll<HTMLElement>('[data-stair-stop]'));
	let timeline: gsap.core.Timeline | undefined;

	const place = (index: number) => {
		const box = root.getBoundingClientRect();
		const stop = stops[index].getBoundingClientRect();
		return { x: stop.left - box.left, y: stop.top - box.top };
	};
	const rest = () => gsap.set(dot, { ...place(stops.length - 1), opacity: 1, scale: 1 });
	window.addEventListener('resize', () => {
		timeline?.progress(1);
		rest();
	});

	if (prefersReducedMotion()) return rest;

	return () => {
		timeline?.kill();
		// Measure the finished staircase before anything moves.
		gsap.set(stairs, { clearProps: 'transform' });
		const points = stops.map((_, index) => place(index));
		const sideways = points[3].y > points[0].y;

		timeline = gsap
			.timeline()
			.from(stairs, { [sideways ? 'xPercent' : 'yPercent']: sideways ? -105 : 105, duration: 0.9, ease: 'expo.out', stagger: 0.12 }, 0.25)
			.fromTo(
				dot,
				{ x: points[0].x, y: points[0].y - 90, opacity: 0, scale: 0.5 },
				{ y: points[0].y, opacity: 1, scale: 1, duration: 0.5, ease: 'power2.in' },
				0.9,
			);
		points.slice(1).forEach((point, index) => {
			const at = 1.75 + index * 0.85;
			const peak = Math.min(point.y, points[index].y) - (sideways ? 0 : 46);
			timeline!.to(dot, { x: point.x, duration: 0.56, ease: 'none' }, at);
			if (sideways) timeline!.to(dot, { y: point.y, duration: 0.56, ease: 'power2.inOut' }, at);
			else
				timeline!
					.to(dot, { y: peak, duration: 0.3, ease: 'power2.out' }, at)
					.to(dot, { y: point.y, duration: 0.26, ease: 'power2.in' }, at + 0.3);
		});
	};
}
