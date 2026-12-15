import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import resourcesToBackend from "i18next-resources-to-backend";
import common from "./locales/en/common.json";
import home from "./locales/en/home.json";
import {
	chooseStartLanguage,
	LANGUAGES,
	DEFAULT_LANGUAGE,
	isLanguage,
	SAVED_LANGUAGE_KEY,
	switchPath,
	type Language,
} from "./languages";

export * from "./languages";
export { formatDate, formatLongDate, formatMoney, formatNumber, localeOf } from "./format";

/** The English texts of the site's shell and home page, bundled; every other text file is a download of its own. */
export const englishResources = { common, home } as const;

/** Every namespace, English, for the types; a page's namespace loads when the page first asks for it. */
export type EnglishTexts = typeof englishResources & {
	alerts: typeof import("./locales/en/alerts.json");
	app: typeof import("./locales/en/app.json");
	auth: typeof import("./locales/en/auth.json");
	blog: typeof import("./locales/en/blog.json");
	cart: typeof import("./locales/en/cart.json");
	company: typeof import("./locales/en/company.json");
	official: typeof import("./locales/en/official.json");
};

/** The namespaces every page needs, loaded before the first render. */
export const STARTING_NAMESPACES = ["common", "home"] as const;

// Each text file not bundled above is a download of its own.
const translations = import.meta.glob<Record<string, unknown>>(["./locales/*/*.json", "!./locales/en/common.json", "!./locales/en/home.json"], {
	import: "default",
});

const saved = () => {
	try {
		return localStorage.getItem(SAVED_LANGUAGE_KEY);
	} catch {
		return null;
	}
};

/**
 * Picks the visit's language, moves the address under its prefix if it has none, and loads its
 * texts. The router is to start only once this is done.
 */
export async function startI18n(): Promise<Language> {
	const { pathname, search, hash } = window.location;
	const start = chooseStartLanguage({ pathname, search, hash, saved: saved(), browser: navigator.languages ?? [] });
	if (start.redirect) window.history.replaceState(window.history.state, "", start.redirect);

	await i18n
		.use(initReactI18next)
		.use(resourcesToBackend((language: string, namespace: string) => translations[`./locales/${language}/${namespace}.json`]?.()))
		.init({
			lng: start.language,
			fallbackLng: DEFAULT_LANGUAGE,
			supportedLngs: [...LANGUAGES],
			resources: { en: englishResources },
			partialBundledLanguages: true,
			ns: [...STARTING_NAMESPACES],
			defaultNS: "common",
			interpolation: { escapeValue: false },
		});
	return start.language;
}

/** The language the page is in. */
export const currentLanguage = (): Language => (isLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE);

export function useLanguage(): Language {
	const { i18n: instance } = useTranslation();
	return isLanguage(instance.language) ? instance.language : DEFAULT_LANGUAGE;
}

/** Keeps the visitor's choice, for the addresses that come without a prefix (emails, payment returns). */
export function saveLanguage(language: Language) {
	try {
		localStorage.setItem(SAVED_LANGUAGE_KEY, language);
	} catch {
		// Private browsing: the choice lasts as long as the address.
	}
}

/** The current page in another language. The router's base changes with it, so the page reloads. */
export const pathIn = (language: Language) => switchPath(window.location, language);

export { i18n };
