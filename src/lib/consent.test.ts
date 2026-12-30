import { describe, expect, it } from "vitest";
import { createConsent, CONSENT_MAX_AGE_MS, type Granted } from "./consent";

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
		updates: [] as Granted[],
		updateConsent: (granted: Granted) => void ports.updates.push(granted),
		clearCookies: (kind: "analytics" | "ads") => void cookies.push(kind),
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

		consent.choose("analytics");

		expect(ports.analyticsLoads).toBe(1);
		expect(ports.updates).toEqual([{ analytics: true, ads: false }]);
		expect(consent.needsChoice()).toBe(false);
		expect(consent.analyticsAllowed()).toBe(true);
	});

	it("is remembered on the next visit, which loads analytics without asking", () => {
		const { ports } = setup();
		createConsent(ports).choose("analytics");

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

		consent.choose("analytics");
		consent.choose("analytics");

		expect(ports.analyticsLoads).toBe(1);
	});
});

describe("rejecting analytics", () => {
	it("does not load analytics and stops asking", () => {
		const { ports } = setup();
		const consent = createConsent(ports);
		consent.start();

		consent.choose("none");

		expect(ports.analyticsLoads).toBe(0);
		expect(consent.needsChoice()).toBe(false);
		expect(consent.analyticsAllowed()).toBe(false);
	});

	it("is remembered on the next visit", () => {
		const { ports } = setup();
		createConsent(ports).choose("none");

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
		consent.choose("analytics");

		consent.choose("none");

		expect(ports.updates).toEqual([
			{ analytics: true, ads: false },
			{ analytics: false, ads: false },
		]);
		expect(cookies).toEqual(["analytics", "ads"]);
		expect(consent.analyticsAllowed()).toBe(false);
	});
});

describe("an old choice", () => {
	it("is asked again once the choice is older than its max age", () => {
		const { ports, at } = setup();
		createConsent(ports).choose("analytics");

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
		consent.choose("none");
		let calls = 0;
		consent.subscribe(() => calls++);

		consent.openSettings();

		expect(consent.needsChoice()).toBe(true);
		expect(calls).toBe(1);
	});
});

describe("advertising", () => {
	it("is granted together with analytics when the visitor accepts all", () => {
		const { ports } = setup();
		const consent = createConsent(ports);

		consent.choose("all");

		expect(ports.updates).toEqual([{ analytics: true, ads: true }]);
		expect(ports.analyticsLoads).toBe(1);
	});

	it("is remembered on the next visit", () => {
		const { ports } = setup();
		createConsent(ports).choose("all");
		ports.updates = [];

		const nextVisit = createConsent(ports);
		nextVisit.start();

		expect(ports.updates).toEqual([{ analytics: true, ads: true }]);
		expect(nextVisit.needsChoice()).toBe(false);
	});

	it("can be withdrawn on its own, which clears only its cookies", () => {
		const { ports, cookies } = setup();
		const consent = createConsent(ports);
		consent.choose("all");

		consent.choose("analytics");

		expect(ports.updates.at(-1)).toEqual({ analytics: true, ads: false });
		expect(cookies).toEqual(["ads"]);
		expect(consent.analyticsAllowed()).toBe(true);
	});
});

describe("a choice made before advertising was asked about", () => {
	it("keeps analytics on without advertising, and is asked again, when it was an accept", () => {
		const { ports, stored } = setup();
		stored.set("cookie-consent", JSON.stringify({ analytics: true, at: 1_000_000_000_000 }));

		const consent = createConsent(ports);
		consent.start();

		expect(ports.updates).toEqual([{ analytics: true, ads: false }]);
		expect(consent.needsChoice()).toBe(true);
	});

	it("still stands when it was a reject", () => {
		const { ports, stored } = setup();
		stored.set("cookie-consent", JSON.stringify({ analytics: false, at: 1_000_000_000_000 }));

		const consent = createConsent(ports);
		consent.start();

		expect(ports.analyticsLoads).toBe(0);
		expect(consent.needsChoice()).toBe(false);
	});
});
