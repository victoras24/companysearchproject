// The visitor's cookie choice: Google Analytics loads only after they accept it.

const KEY = "cookie-consent";
const GA_ID = "G-YJFV1TS6W7";

/** A choice is asked again after about a year. */
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

type Stored = { analytics: boolean; at: number };

export type ConsentPorts = {
	storage: { getItem(key: string): string | null; setItem(key: string, value: string): void };
	loadAnalytics(): void;
	updateConsent(state: "granted" | "denied"): void;
	clearAnalyticsCookies(): void;
	now(): number;
};

export function createConsent(ports: ConsentPorts) {
	const listeners = new Set<() => void>();
	let loaded = false;
	let reopened = false;

	const read = (): Stored | null => {
		try {
			const raw = ports.storage.getItem(KEY);
			if (!raw) return null;
			const value = JSON.parse(raw) as Stored;
			if (typeof value?.analytics !== "boolean" || typeof value.at !== "number") return null;
			if (ports.now() - value.at > CONSENT_MAX_AGE_MS) return null;
			return value;
		} catch {
			return null;
		}
	};

	const notify = () => listeners.forEach((listener) => listener());

	const grant = () => {
		ports.updateConsent("granted");
		if (!loaded) {
			loaded = true;
			ports.loadAnalytics();
		}
	};

	return {
		/** On page load: turns analytics on if the visitor already accepted it. */
		start() {
			if (read()?.analytics) grant();
		},
		needsChoice: () => reopened || read() === null,
		analyticsAllowed: () => read()?.analytics === true,
		choose(analytics: boolean) {
			const before = read()?.analytics === true;
			try {
				ports.storage.setItem(KEY, JSON.stringify({ analytics, at: ports.now() } satisfies Stored));
			} catch {
				// Storage can be blocked; the choice still applies to this visit.
			}
			reopened = false;
			if (analytics) grant();
			else if (before || loaded) {
				ports.updateConsent("denied");
				ports.clearAnalyticsCookies();
			}
			notify();
		},
		openSettings() {
			reopened = true;
			notify();
		},
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		},
	};
}

type Gtag = (...args: unknown[]) => void;
const gtag: Gtag = (...args) => (window as unknown as { gtag?: Gtag }).gtag?.(...args);

/** Deletes Google Analytics' _ga cookies on this domain and its parent. */
function clearGaCookies() {
	const host = location.hostname;
	const domains = ["", host, "." + host.split(".").slice(-2).join(".")];
	for (const cookie of document.cookie.split(";")) {
		const name = cookie.split("=")[0].trim();
		if (!name.startsWith("_ga")) continue;
		for (const domain of domains) {
			document.cookie = `${name}=; Max-Age=0; path=/${domain ? "; domain=" + domain : ""}`;
		}
	}
}

/** The site's one consent store, wired to the browser. */
export const consent = createConsent({
	storage: {
		getItem: (key) => localStorage.getItem(key),
		setItem: (key, value) => localStorage.setItem(key, value),
	},
	loadAnalytics: () => {
		const script = document.createElement("script");
		script.async = true;
		script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
		document.head.appendChild(script);
	},
	updateConsent: (state) => gtag("consent", "update", { analytics_storage: state }),
	clearAnalyticsCookies: clearGaCookies,
	now: () => Date.now(),
});
