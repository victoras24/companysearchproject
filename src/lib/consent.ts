// The visitor's cookie choice: Google Analytics loads only after they accept it, and Google Ads
// may measure its ads only if they accept that too.

const KEY = "cookie-consent";
const GA_ID = "G-YJFV1TS6W7";

/** A choice is asked again after about a year. */
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

/** What the visitor allows: nothing optional, analytics, or analytics and measuring our ads. */
export type Choice = "none" | "analytics" | "all";

export type Granted = { analytics: boolean; ads: boolean };

/** `ads` is missing from choices made before advertising was asked about. */
type Stored = { analytics: boolean; ads?: boolean; at: number };

export type ConsentPorts = {
	storage: { getItem(key: string): string | null; setItem(key: string, value: string): void };
	loadAnalytics(): void;
	updateConsent(granted: Granted): void;
	clearCookies(kind: "analytics" | "ads"): void;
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

	const grant = (ads: boolean) => {
		ports.updateConsent({ analytics: true, ads });
		if (!loaded) {
			loaded = true;
			ports.loadAnalytics();
		}
	};

	return {
		/** On page load: turns analytics on if the visitor already accepted it. */
		start() {
			const stored = read();
			if (stored?.analytics) grant(stored.ads === true);
		},
		/** Also true for an accept from before advertising was asked about; a reject from then stands. */
		needsChoice: () => {
			const stored = read();
			return reopened || stored === null || (stored.analytics && stored.ads === undefined);
		},
		analyticsAllowed: () => read()?.analytics === true,
		choose(choice: Choice) {
			const before = read();
			const analytics = choice !== "none";
			const ads = choice === "all";
			try {
				ports.storage.setItem(KEY, JSON.stringify({ analytics, ads, at: ports.now() } satisfies Stored));
			} catch {
				// Storage can be blocked; the choice still applies to this visit.
			}
			reopened = false;
			if (analytics) {
				grant(ads);
				if (before?.ads && !ads) ports.clearCookies("ads");
			} else if (before?.analytics || loaded) {
				ports.updateConsent({ analytics: false, ads: false });
				ports.clearCookies("analytics");
				ports.clearCookies("ads");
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
export const gtag: Gtag = (...args) => (window as unknown as { gtag?: Gtag }).gtag?.(...args);

/** Deletes the cookies Google sets here whose names start with `prefix`, on this domain and its parent. */
function clearGoogleCookies(prefix: string) {
	const host = location.hostname;
	const domains = ["", host, "." + host.split(".").slice(-2).join(".")];
	for (const cookie of document.cookie.split(";")) {
		const name = cookie.split("=")[0].trim();
		if (!name.startsWith(prefix)) continue;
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
	// ad_personalization stays denied: we measure our ads, and do not follow visitors with them.
	updateConsent: ({ analytics, ads }) =>
		gtag("consent", "update", {
			analytics_storage: analytics ? "granted" : "denied",
			ad_storage: ads ? "granted" : "denied",
			ad_user_data: ads ? "granted" : "denied",
		}),
	clearCookies: (kind) => clearGoogleCookies(kind === "ads" ? "_gcl" : "_ga"),
	now: () => Date.now(),
});
