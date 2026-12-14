// What the app's Save, Track and Report buttons do, wherever they are: the change itself, the
// question before one that is final or costs a swap, and the line that says what happened.

import i18n from "i18next";
import { toast } from "sonner";
import { reportPrice } from "@/checkout";
import type { ICartItem } from "@/gEntities";
import { go } from "@/lib/navigation";
import { library, toLibraryCompany, type LibraryCompany, type SavableOrganisation } from "@/library";
import type { CartModel } from "@/pages/Cart/Cart_model";
import { planLabel } from "@/plans";
import { tracking, type TrackableOrganisation } from "@/tracking";
import { ask } from "./dialog";
import { APP, organisationId, trackedPath } from "./routes";

// The app's texts are loaded before any of its screens shows.
const t = i18n.getFixedT(null, "app");

type Action = { label: string; onClick: () => void };

/** One line at the bottom of the screen, with at most one thing to do about it. */
export function flash(message: string, action?: Action) {
	toast(message, { duration: 4200, action });
}

const seePlans = (): Action => ({ label: t("actions.seePlans"), onClick: () => go(APP.plans) });

const nameOf = (organisation: { organisationName?: string | null }) => organisation.organisationName ?? t("actions.thisCompany");

/** Saves a company, or takes it out of the saved ones. */
export async function toggleSave(organisation: SavableOrganisation) {
	const company = toLibraryCompany(organisation);
	if (library.isSaved(company)) return removeSaved(company);

	const result = await library.toggleFavourite(company);
	if (!result.ok) return toast.error(t("actions.saveFailed"));

	const id = organisationId(company);
	flash(t("actions.saved", { name: nameOf(company) }), {
		label: t("actions.addToGroup"),
		onClick: () => go(id ? `${APP.saved}?group=${encodeURIComponent(id)}` : APP.saved),
	});
}

/** Takes a company out of the saved ones, with a way to put it back. */
export async function removeSaved(company: LibraryCompany) {
	const result = await library.removeFavourite(company);
	if (!result.ok) return toast.error(t("actions.removeFailed"));

	flash(t("actions.removed", { name: nameOf(company) }), {
		label: t("actions.undo"),
		onClick: async () => {
			if (library.isSaved(company)) return;
			const restored = await library.toggleFavourite(company);
			if (!restored.ok) toast.error(t("actions.saveAgainFailed"));
		},
	});
}

/** Tracks a company, or stops tracking it, asking first where the plan makes it final or a swap. */
export function toggleTrack(organisation: TrackableOrganisation) {
	const availability = tracking.availability(organisation);
	if (availability === "unknown") return;
	if (availability === "tracked") return stopTracking(organisation);

	const name = nameOf(organisation);
	const plan = planLabel(tracking.plan);

	if (availability === "no-swap") return flash(t("actions.noSwaps"), seePlans());
	if (availability === "no-slot") {
		return flash(
			tracking.plan === "free" ? t("actions.freeOne") : t("actions.noSlots", { plan }),
			seePlans()
		);
	}

	const start = async () => {
		const result = await tracking.track(organisation);
		if (!result.ok) return toast.error(result.message);
		flash(t("actions.started", { name }), { label: t("actions.view"), onClick: () => go(trackedPath(organisation)) });
	};

	if (availability === "swap") {
		const full = tracking.slotsUsed >= tracking.slots;
		return ask(
			{
				title: t("actions.swapTitle", { name }),
				body: full
					? t("actions.swapBodyFull", { count: tracking.swapsLeft, slots: tracking.slots })
					: t("actions.swapBody", { count: tracking.swapsLeft }),
				confirm: t("actions.useSwap"),
			},
			start
		);
	}

	// With no swaps a slot is used for good, so the user agrees to it first.
	if (tracking.swapsAMonth === 0) {
		const unused = tracking.slots - tracking.slotsUsed;
		return ask(
			{
				title: t("actions.trackTitle", { name }),
				body:
					tracking.plan === "free"
						? t("actions.freeFinal")
						: unused === 1
							? t("actions.lastSlot", { plan })
							: t("actions.useSlot", { count: unused, plan }),
				confirm: t("actions.track"),
			},
			start
		);
	}

	void start();
}

/** Stops tracking, where the plan lets a tracked company go. */
export function stopTracking(organisation: TrackableOrganisation) {
	const name = nameOf(organisation);

	if (tracking.untrackRefusal) {
		return flash(
			tracking.plan === "free"
				? t("actions.freeCantChange")
				: t("actions.noSwapsCantChange", { plan: planLabel(tracking.plan) }),
			seePlans()
		);
	}

	ask(
		{
			title: t("actions.stopTitle", { name }),
			body: t("actions.stopBody", { count: tracking.swapsLeft }),
			confirm: t("actions.stop"),
			danger: true,
		},
		async () => {
			const result = await tracking.untrack(organisation);
			if (result.ok) flash(t("actions.stopped", { name }));
			else toast.error(result.message);
		}
	);
}

/** Puts a company's report in the cart; for one already there, opens the cart. */
export function orderReport(cart: CartModel, item: ICartItem) {
	if (cart.has(item)) return go(APP.cart);

	cart.addItem(item, { announce: false });
	flash(t("actions.reportAdded", { price: reportPrice() }), { label: t("actions.checkout"), onClick: () => go(APP.cart) });
}
