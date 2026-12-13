import type { content } from '../i18n/content';
import {
	findAddon,
	addonBlock,
	findDomain,
	formatRupiah,
	normalizeDomain,
	normalizeWhatsapp,
	priceOrder,
	upgradeSuggestion,
	validEmail,
	validTemplateId,
} from './order-pricing';
import type { DomainError, OrderDraft, OrderSelection } from './order-pricing';
import { orderMessage } from './order-message';
import { clearDraft, loadDraft, saveDraft, ORDER_STEP_COUNT } from './order-draft';
import { openWhatsApp } from './whatsapp';
import { isPackageId, type PackageId } from '../data/order-options';

type OrderText = (typeof content)['id']['order'];

interface ClientText {
	site: string;
	order: OrderText;
	addons: Record<string, { name: string; unit: string }>;
	categories: Record<string, string>;
	templateCategories: Record<string, string>;
	pagesLabel: string;
	packages: Record<PackageId, { name: string; price: string }>;
}

interface TemplateEntry {
	code: string;
	name: string;
	category: string;
	type: string;
	pages: number;
	thumbnail: boolean;
}

/**
 * The /order/ configurator (ADR 0015): package and template from the catalog, then domain, add-ons, customer details and
 * review, ending in a WhatsApp message. Only the non-personal draft is saved; customer details live in the form.
 */
export function initOrderConfigurator(root: HTMLElement) {
	const text = JSON.parse(root.querySelector('[data-order-text]')?.textContent ?? '{}') as ClientText;
	const t = text.order;
	const form = root.querySelector<HTMLFormElement>('[data-order-form]')!;
	const steps = Array.from(form.querySelectorAll<HTMLElement>('[data-order-step]'));
	const indicators = Array.from(form.querySelectorAll<HTMLElement>('[data-step-indicator]'));
	const $ = <T extends HTMLElement>(selector: string, scope: ParentNode = root) => scope.querySelector<T>(selector);
	const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

	const draft: OrderDraft = loadDraft();
	let template: TemplateEntry | undefined;

	// A link from the catalog (?package=…&template=…) wins over the saved draft, then the URL is cleaned so a later
	// upgrade is not undone by a reload.
	const params = new URLSearchParams(window.location.search);
	const requestedPackage = params.get('package');
	const requestedTemplate = params.get('template');
	const packageError = requestedPackage !== null && !isPackageId(requestedPackage);
	if (isPackageId(requestedPackage)) draft.packageId = requestedPackage;
	if (requestedTemplate !== null) draft.templateId = validTemplateId(requestedTemplate) ? requestedTemplate : undefined;
	if (requestedPackage !== null || requestedTemplate !== null) history.replaceState(null, '', window.location.pathname);

	const selection = (): OrderSelection => ({ packageId: draft.packageId!, extension: draft.domain.extension, addons: draft.addons });
	const save = () => saveDraft(draft);

	// ---- Package and template ----

	function showBlockers(templateMessage?: string) {
		const needsPackage = !draft.packageId;
		const needsTemplate = !template;
		const packageBlocker = $('[data-blocker="package"]')!;
		packageBlocker.hidden = !needsPackage;
		if (packageError) $('[data-blocker-text]', packageBlocker)!.textContent = t.invalidPackage;
		const templateBlocker = $('[data-blocker="template"]')!;
		templateBlocker.hidden = !needsTemplate;
		if (templateMessage) $('[data-blocker-text]', templateBlocker)!.textContent = templateMessage;
		$('[data-order-loading]')!.hidden = true;
		form.hidden = needsPackage || needsTemplate;
		$('.order-summary')!.classList.toggle('is-pending', needsPackage);
	}

	function renderSelection() {
		const pack = draft.packageId ? text.packages[draft.packageId] : undefined;
		$('[data-selection-package]')!.textContent = pack?.name ?? '—';
		$('[data-selection-price]')!.textContent = pack?.price ?? '';
		$('[data-selection-template]')!.textContent = template ? template.name : '—';
		$('[data-selection-template-meta]')!.textContent = template
			? `#${template.code} · ${text.templateCategories[template.category] ?? ''}`
			: '';
		const image = $<HTMLImageElement>('[data-selection-image]')!;
		image.hidden = !template?.thumbnail;
		if (template?.thumbnail) image.src = `/images/templates/${template.code}.webp`;
	}

	root.querySelectorAll<HTMLButtonElement>('[data-choose-package]').forEach((button) =>
		button.addEventListener('click', () => {
			const id = button.dataset.choosePackage;
			if (!isPackageId(id)) return;
			draft.packageId = id;
			save();
			start();
		}),
	);

	// ---- Domain ----

	const domainInput = field('domain');
	const domainError = (error?: DomainError) => showError('domain', error ? t.domain.errors[error] : '');

	/** Applies a typed full domain ("kopi.com"): the extension moves to the radios so it is never doubled. */
	function readDomain(commit: boolean) {
		const result = normalizeDomain(domainInput.value);
		if (commit && !result.error && result.extension && findDomain(result.extension)) {
			draft.domain.extension = result.extension;
			form.querySelector<HTMLInputElement>(`input[name="extension"][value="${CSS.escape(result.extension)}"]`)!.checked = true;
		}
		if (commit && !result.error) domainInput.value = result.name;
		draft.domain.name = result.error ? domainInput.value : result.name;
		return result;
	}

	function renderDomain() {
		const result = normalizeDomain(domainInput.value);
		const extension = result.extension && findDomain(result.extension) ? result.extension : draft.domain.extension;
		$('[data-domain-suffix]')!.textContent = draft.domain.extension;
		$('[data-domain-preview]')!.textContent = `${result.error ? t.domain.placeholder : result.name}${extension}`;
		const option = findDomain(draft.domain.extension);
		$('[data-domain-note="promo"]')!.hidden = !option?.isPromotional;
		$('[data-domain-note="document"]')!.hidden = !option?.requiresDocument;
	}

	domainInput.addEventListener('input', () => {
		readDomain(false);
		if (domainInput.getAttribute('aria-invalid') === 'true') domainError(normalizeDomain(domainInput.value).error);
		renderDomain();
		save();
	});
	domainInput.addEventListener('change', () => {
		const result = readDomain(true);
		if (domainInput.value) domainError(result.error);
		renderAll();
	});
	form.querySelectorAll<HTMLInputElement>('input[name="extension"]').forEach((radio) =>
		radio.addEventListener('change', () => {
			draft.domain.extension = radio.value;
			renderAll();
		}),
	);

	// ---- Add-ons ----

	const addonRows = Array.from(form.querySelectorAll<HTMLElement>('[data-addon]'));
	const quantityOf = (id: string) => draft.addons.find((choice) => choice.addonId === id)?.quantity ?? 0;

	function setQuantity(id: string, quantity: number) {
		const item = findAddon(id);
		if (!item) return;
		const limit = item.quantityEnabled ? item.maxQuantity : 1;
		const clamped = Math.min(Math.max(Math.round(Number.isFinite(quantity) ? quantity : 0), 0), limit);
		draft.addons = draft.addons.filter((choice) => choice.addonId !== id);
		if (clamped > 0) draft.addons.push({ addonId: id, quantity: clamped });
		renderAll();
	}

	addonRows.forEach((row) => {
		const id = row.dataset.addon!;
		const input = row.querySelector<HTMLInputElement>('input')!;
		if (input.type === 'checkbox') input.addEventListener('change', () => setQuantity(id, input.checked ? 1 : 0));
		else input.addEventListener('change', () => setQuantity(id, input.valueAsNumber));
		row
			.querySelectorAll<HTMLButtonElement>('[data-qty-step]')
			.forEach((button) => button.addEventListener('click', () => setQuantity(id, quantityOf(id) + Number(button.dataset.qtyStep))));
	});

	function renderAddons() {
		const packageId = draft.packageId!;
		// Included or unavailable add-ons are dropped from the draft, so they can never be charged.
		draft.addons = draft.addons.filter((choice) => !addonBlock(findAddon(choice.addonId), packageId));
		addonRows.forEach((row) => {
			const id = row.dataset.addon!;
			const block = addonBlock(findAddon(id), packageId);
			const quantity = quantityOf(id);
			const input = row.querySelector<HTMLInputElement>('input')!;
			row.classList.toggle('is-included', block === 'included');
			row.classList.toggle('has-quantity', input.type !== 'checkbox' && quantity > 0);
			row.querySelector<HTMLElement>('.addon-included')!.hidden = block !== 'included';
			input.disabled = block !== undefined;
			if (input.type === 'checkbox') input.checked = quantity > 0 || block === 'included';
			else input.value = String(quantity);
			row.querySelectorAll<HTMLButtonElement>('[data-qty-step]').forEach((button) => {
				const step = Number(button.dataset.qtyStep);
				button.disabled = block !== undefined || (step < 0 ? quantity <= 0 : quantity >= Number(input.max));
			});
		});

		const suggestion = upgradeSuggestion(selection());
		const box = $('[data-upgrade]')!;
		box.hidden = !suggestion;
		if (suggestion) {
			$('[data-upgrade-text]', box)!.textContent = t.addons.upgrade.text
				.replace('{current}', formatRupiah(suggestion.currentTotal))
				.replace('{business}', formatRupiah(suggestion.price.total));
		}
	}

	$('[data-upgrade-accept]')!.addEventListener('click', () => {
		const suggestion = upgradeSuggestion(selection());
		if (!suggestion) return;
		draft.packageId = suggestion.selection.packageId;
		draft.addons = suggestion.selection.addons;
		renderAll();
		steps[1].querySelector<HTMLElement>('h2')?.focus();
	});

	// ---- Summary ----

	const addonLabel = (id: string) => text.addons[id]?.name ?? id;

	function renderSummary() {
		const price = priceOrder(selection());
		const pack = text.packages[draft.packageId!];
		$('[data-summary-lines]')!.replaceChildren(
			...price.lines.flatMap((line) => {
				const dt = document.createElement('dt');
				const dd = document.createElement('dd');
				dt.textContent =
					line.kind === 'package'
						? pack.name
						: line.kind === 'domain'
							? t.summary.domain.replace('{extension}', line.id)
							: `${addonLabel(line.id)}${line.quantity > 1 ? ` ×${line.quantity}` : ''}`;
				dd.textContent = `${formatRupiah(line.subtotal)}${line.pricingType === 'yearly' ? t.addons.perYear : ''}`;
				return [dt, dd];
			}),
		);
		const quotations = $('[data-summary-quotations]')!;
		quotations.hidden = price.quotations.length === 0;
		quotations.querySelector('ul')!.replaceChildren(
			...price.quotations.map((id) => {
				const item = document.createElement('li');
				item.textContent = addonLabel(id);
				return item;
			}),
		);
		const total = formatRupiah(price.total);
		$('[data-summary-total]')!.textContent = total;
		$('[data-summary-total-mobile]')!.textContent = total;
		$('[data-summary-total-toggle]')!.textContent = total;
		return price;
	}

	// ---- Customer ----

	function showError(name: string, message: string) {
		const error = $(`[data-error="${name}"]`)!;
		error.textContent = message;
		error.hidden = !message;
		field(name).setAttribute('aria-invalid', String(Boolean(message)));
	}

	const customer = () => ({
		name: field('name').value.trim(),
		business: field('business').value.trim(),
		whatsapp: normalizeWhatsapp(field('whatsapp').value) ?? '',
		email: field('email').value.trim(),
		category: text.categories[(form.elements.namedItem('category') as HTMLSelectElement).value] ?? '',
		notes: (form.elements.namedItem('notes') as HTMLTextAreaElement).value,
	});

	function customerErrors() {
		const errors: [string, string][] = [];
		for (const name of ['name', 'business']) if (!field(name).value.trim()) errors.push([name, t.customer.errors.required]);
		const phone = field('whatsapp').value.trim();
		if (!phone) errors.push(['whatsapp', t.customer.errors.required]);
		else if (!normalizeWhatsapp(phone)) errors.push(['whatsapp', t.customer.errors.whatsapp]);
		const email = field('email').value.trim();
		if (!email) errors.push(['email', t.customer.errors.required]);
		else if (!validEmail(email)) errors.push(['email', t.customer.errors.email]);
		return errors;
	}

	['name', 'business', 'whatsapp', 'email'].forEach((name) =>
		field(name).addEventListener('input', () => {
			// Clear an error as soon as the field is fixed; new errors only appear when continuing.
			if (field(name).getAttribute('aria-invalid') === 'true' && !customerErrors().some(([key]) => key === name)) showError(name, '');
		}),
	);

	// ---- Review ----

	function rows(pairs: [string, string][]) {
		const list = document.createElement('dl');
		list.append(
			...pairs.flatMap(([term, value]) => {
				const dt = document.createElement('dt');
				const dd = document.createElement('dd');
				dt.textContent = term;
				dd.textContent = value.trim() || '-';
				return [dt, dd];
			}),
		);
		return list;
	}

	function renderReview() {
		const price = priceOrder(selection());
		const pack = text.packages[draft.packageId!];
		const info = customer();
		const domainName = `${draft.domain.name}${draft.domain.extension}`;
		const domainLine = price.lines.find((line) => line.kind === 'domain');
		const packageSection = $('[data-review="package"]')!;
		packageSection.replaceChildren(
			rows([
				[t.packageLabel, `${pack.name} · ${pack.price}`],
				[t.templateLabel, template?.name ?? '-'],
				[t.review.templateId, template ? `#${template.code}` : '-'],
			]),
		);
		if (template?.thumbnail) {
			const image = document.createElement('img');
			Object.assign(image, { src: `/images/templates/${template.code}.webp`, alt: '', width: 640, height: 400 });
			packageSection.append(image);
		}
		$('[data-review="domain"]')!.replaceChildren(
			rows([
				[t.domain.preview, domainName],
				[t.review.extension, draft.domain.extension],
				[t.review.domainCost, domainLine ? formatRupiah(domainLine.subtotal) : t.domain.free],
				[t.review.domainStatus, t.review.domainPending],
			]),
		);
		const addonLines = price.lines.filter((line) => line.kind === 'addon');
		$('[data-review="addons"]')!.replaceChildren(
			addonLines.length || price.quotations.length
				? rows([
						...addonLines.map((line): [string, string] => [
							addonLabel(line.id),
							`${t.review.unitPrice.replace('{quantity}', String(line.quantity)).replace('{price}', formatRupiah(line.unitPrice))} = ${formatRupiah(line.subtotal)}${line.pricingType === 'yearly' ? t.addons.perYear : ''}`,
						]),
						...price.quotations.map((id): [string, string] => [addonLabel(id), t.review.quotationTitle]),
					])
				: rows([[t.review.addonsTitle, t.review.noAddons]]),
		);
		$('[data-review="customer"]')!.replaceChildren(
			rows([
				[t.customer.name, info.name],
				[t.customer.business, info.business],
				[t.customer.whatsapp, info.whatsapp ? `+${info.whatsapp}` : ''],
				[t.customer.email, info.email],
				[t.customer.category, info.category],
				[t.customer.notes, info.notes],
			]),
		);
	}

	// ---- Steps ----

	const nextButton = $<HTMLButtonElement>('[data-step-next]')!;

	function show(index: number, focus = true) {
		draft.currentStep = Math.min(Math.max(index, 0), ORDER_STEP_COUNT - 1);
		save();
		steps.forEach((step, i) => (step.hidden = i !== draft.currentStep));
		indicators.forEach((item, i) => {
			item.classList.toggle('is-current', i === draft.currentStep);
			item.classList.toggle('is-done', i < draft.currentStep);
			if (i === draft.currentStep) item.setAttribute('aria-current', 'step');
			else item.removeAttribute('aria-current');
			item.querySelector<HTMLButtonElement>('[data-goto-step]')!.disabled = i >= draft.currentStep;
		});
		$('[data-stepper]')!.style.setProperty('--progress', String(draft.currentStep / (ORDER_STEP_COUNT - 1)));
		const last = draft.currentStep === ORDER_STEP_COUNT - 1;
		$('[data-step-back]')!.hidden = draft.currentStep === 0;
		nextButton.hidden = last;
		$('[data-submit]')!.hidden = !last;
		updateNextLabel();
		if (last) renderReview();
		if (!focus) return;
		const header = document.querySelector<HTMLElement>('[data-site-header]')?.offsetHeight ?? 0;
		window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - header - 16 });
		steps[draft.currentStep].querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
	}

	function updateNextLabel() {
		$('[data-step-next-label]', nextButton)!.textContent =
			draft.currentStep === 1 && draft.addons.length === 0 ? (nextButton.dataset.skip ?? '') : (nextButton.dataset.next ?? '');
	}

	/** Shows the errors of a step and returns whether it may be left; focus goes to the first problem. */
	function validateStep(index: number, focus = true) {
		if (index === 0) {
			const result = readDomain(true);
			domainError(result.error);
			renderAll();
			if (result.error && focus) domainInput.focus();
			return !result.error;
		}
		if (index === 2) {
			const errors = customerErrors();
			for (const name of ['name', 'business', 'whatsapp', 'email']) showError(name, errors.find(([key]) => key === name)?.[1] ?? '');
			if (errors.length && focus) field(errors[0][0]).focus();
			return errors.length === 0;
		}
		return true;
	}

	nextButton.addEventListener('click', () => {
		if (validateStep(draft.currentStep)) show(draft.currentStep + 1);
	});
	$('[data-step-back]')!.addEventListener('click', () => show(draft.currentStep - 1));
	form
		.querySelectorAll<HTMLButtonElement>('[data-edit-step]')
		.forEach((button) => button.addEventListener('click', () => show(Number(button.dataset.editStep))));
	// Completed steps in the stepper are buttons back to that step; later steps stay disabled until reached.
	form
		.querySelectorAll<HTMLButtonElement>('[data-goto-step]')
		.forEach((button) => button.addEventListener('click', () => show(Number(button.dataset.gotoStep))));

	const summaryToggle = $<HTMLButtonElement>('[data-summary-toggle]')!;
	summaryToggle.addEventListener('click', () => {
		const open = summaryToggle.getAttribute('aria-expanded') !== 'true';
		summaryToggle.setAttribute('aria-expanded', String(open));
		summaryToggle.closest('.order-summary')!.classList.toggle('is-open', open);
		$('[data-summary-toggle-label]', summaryToggle)!.textContent = (open ? summaryToggle.dataset.hide : summaryToggle.dataset.show) ?? '';
	});

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		const status = $('[data-order-status]')!;
		// Every earlier step must still be valid: the customer may have come back to an old draft.
		const invalid = [0, 2].find((index) => !validateStep(index, false));
		if (invalid !== undefined) {
			status.textContent = t.review.incomplete;
			show(invalid);
			validateStep(invalid);
			return;
		}
		const consent = field('consent');
		showError('consent', consent.checked ? '' : t.review.consentError);
		if (!consent.checked) {
			consent.focus();
			return;
		}
		const info = customer();
		openWhatsApp(
			orderMessage(t.message, {
				site: text.site,
				packageName: text.packages[draft.packageId!].name,
				templateName: template?.name ?? '-',
				templateId: template ? `#${template.code}` : '-',
				domain: `${draft.domain.name}${draft.domain.extension}`,
				price: priceOrder(selection()),
				addonName: addonLabel,
				perYear: t.addons.perYear,
				customer: { ...info, whatsapp: `+${info.whatsapp}` },
			}),
		);
		// Opening WhatsApp is not an order: the team confirms it after the message arrives.
		status.textContent = t.review.sent;
	});

	const resetDialog = $<HTMLDialogElement>('[data-reset-dialog]')!;
	$('[data-order-reset]')!.addEventListener('click', () => resetDialog.showModal());
	// A click on the backdrop lands on the dialog itself, not on its form.
	resetDialog.addEventListener('click', (event) => {
		if (event.target === resetDialog) resetDialog.close('cancel');
	});
	resetDialog.addEventListener('close', () => {
		if (resetDialog.returnValue !== 'confirm') return;
		clearDraft();
		window.location.href = window.location.pathname;
	});

	function renderAll() {
		renderSelection();
		renderDomain();
		renderAddons();
		renderSummary();
		updateNextLabel();
		save();
	}

	// ---- Start ----

	let index: Promise<TemplateEntry[]> | undefined;

	async function start() {
		renderSelection();
		if (!draft.templateId) return showBlockers();
		try {
			index ??= fetch('/templates/search.json').then((response) => {
				if (!response.ok) throw new Error(String(response.status));
				return response.json() as Promise<TemplateEntry[]>;
			});
			const entries = await index;
			template = entries.find((entry) => entry.code === draft.templateId);
			if (!template) {
				const missing = draft.templateId;
				draft.templateId = undefined;
				save();
				renderSelection();
				return showBlockers(t.templateNotFound.replace('{code}', missing));
			}
		} catch {
			index = undefined;
			return showBlockers(t.templateUnavailable);
		}
		showBlockers();
		if (!draft.packageId) return renderSelection();
		domainInput.value = draft.domain.name;
		form.querySelector<HTMLInputElement>(`input[name="extension"][value="${CSS.escape(draft.domain.extension)}"]`)!.checked = true;
		renderAll();
		show(draft.currentStep, false);
	}

	void start();
}
