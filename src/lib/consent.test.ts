import { describe, expect, it } from "vitest";
import { createConsent, CONSENT_MAX_AGE_MS } from "./consent";

function setup(now = 1_000_000_000_000) {
	const stored = new Map<string, string>();
	const cookies: string[] = [];
	const ports = {
		storage: {
			getItem: (key: string) => stored.get(key) ?? null,
			setItem: (key: string, value: string) => void stored.set(key, value),
		},
		analyticsLoads: 0,
		loadAnalytics: () => void ports.analyticsLoads++,
		updates: [] as ("granted" | "denied")[],
		updateConsent: (state: "granted" | "denied") => void ports.updates.push(state),
		clearAnalyticsCookies: () => void cookies.push("cleared"),
		now: () => now,
	};
	return { ports, stored, cookies, at: (time: number) => (now = time) };
}

describe("a visitor who has not chosen yet", () => {
	it("is asked, and analytics does not load", () => {
		const { ports } = setup();
		const consent = createConsent(ports);

		consent.start();

		expect(consent.needsChoice()).toBe(true);
		expect(ports.analyticsLoads).toBe(0);
	});
});

describe("accepting analytics", () => {
	it("loads analytics, grants it and stops asking", () => {
		const { ports } = setup();
		const consent = createConsent(ports);
		consent.start();

		consent.choose(true);

		expect(ports.analyticsLoads).toBe(1);
		expect(ports.updates).toEqual(["granted"]);
		expect(consent.needsChoice()).toBe(false);
		expect(consent.analyticsAllowed()).toBe(true);
	});

	it("is remembered on the next visit, which loads analytics without asking", () => {
		const { ports } = setup();
		createConsent(ports).choose(true);

		const loads = { n: 0 };
		const nextVisit = createConsent({ ...ports, loadAnalytics: () => void loads.n++ });
		nextVisit.start();

		expect(nextVisit.needsChoice()).toBe(false);
		expect(loads.n).toBe(1);
	});

	it("loads analytics only once", () => {
		const { ports } = setup();
		const consent = createConsent(ports);
		consent.start();

		consent.choose(true);
		consent.choose(true);

		expect(ports.analyticsLoads).toBe(1);
	});
});

describe("rejecting analytics", () => {
	it("does not load analytics and stops asking", () => {
		const { ports } = setup();
		const consent = createConsent(ports);
		consent.start();

		consent.choose(false);

		expect(ports.analyticsLoads).toBe(0);
		expect(consent.needsChoice()).toBe(false);
		expect(consent.analyticsAllowed()).toBe(false);
	});

	it("is remembered on the next visit", () => {
		const { ports } = setup();
		createConsent(ports).choose(false);

		const nextVisit = createConsent(ports);
		nextVisit.start();

		expect(nextVisit.needsChoice()).toBe(false);
		expect(ports.analyticsLoads).toBe(0);
	});
});

describe("withdrawing consent after accepting", () => {
	it("denies analytics and clears its cookies", () => {
		const { ports, cookies } = setup();
		const consent = createConsent(ports);
		consent.choose(true);

		consent.choose(false);

		expect(ports.updates).toEqual(["granted", "denied"]);
		expect(cookies).toEqual(["cleared"]);
		expect(consent.analyticsAllowed()).toBe(false);
	});
});

describe("an old choice", () => {
	it("is asked again once the choice is older than its max age", () => {
		const { ports, at } = setup();
		createConsent(ports).choose(true);

		at(1_000_000_000_000 + CONSENT_MAX_AGE_MS + 1);
		const loads = { n: 0 };
		const later = createConsent({ ...ports, loadAnalytics: () => void loads.n++ });
		later.start();

		expect(later.needsChoice()).toBe(true);
		expect(loads.n).toBe(0);
	});

	it("ignores a stored value it cannot read", () => {
		const { ports, stored } = setup();
		stored.set("cookie-consent", "not json");

		const consent = createConsent(ports);
		consent.start();

		expect(consent.needsChoice()).toBe(true);
	});
});

describe("cookie settings", () => {
	it("can be reopened after a choice, and tells listeners", () => {
		const { ports } = setup();
		const consent = createConsent(ports);
		consent.choose(false);
		let calls = 0;
		consent.subscribe(() => calls++);

		consent.openSettings();

		expect(consent.needsChoice()).toBe(true);
		expect(calls).toBe(1);
	});
});
