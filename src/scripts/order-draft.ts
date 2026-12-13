import { emptyDraft, parseDraft, type OrderDraft } from './order-pricing';

/** The non-personal order draft in localStorage, shared by the catalog and the order configurator (ADR 0015). */
const KEY = 'prasetya.order.draft';

export const ORDER_STEP_COUNT = 4;

export function loadDraft(): OrderDraft {
	try {
		return parseDraft(localStorage.getItem(KEY), ORDER_STEP_COUNT);
	} catch {
		return emptyDraft(); // Storage blocked (private mode, settings): the order still works, it just does not survive a reload.
	}
}

export function saveDraft(draft: OrderDraft) {
	try {
		localStorage.setItem(KEY, JSON.stringify(draft));
	} catch {
		// See loadDraft.
	}
}

export function clearDraft() {
	try {
		localStorage.removeItem(KEY);
	} catch {
		// See loadDraft.
	}
}
