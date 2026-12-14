import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import resourcesToBackend from "i18next-resources-to-backend";
import common from "./locales/en/common.json";
import home from "./locales/en/home.json";
import {
	chooseStartLanguage,
	DEFAULT_LANGUAGE,
	isLanguage,
	SAVED_LANGUAGE_KEY,
	switchPath,
	type Language,
} from "./languages";

export * from "./languages";
export { formatDate, formatNumber } from "./format";

/** The English texts, bundled; Greek and Russian are downloaded only by those who read them. */
export const englishResources = { common, home } as const;

// Greek and Russian texts, each file a download of its own. English is bundled above.
const translations = import.meta.glob<Record<string, unknown>>(["./locales/*/*.json", "!./locales/en/*.json"], { import: "default" });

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
			supportedLngs: ["en", "el", "ru"],
			resources: { en: englishResources },
			partialBundledLanguages: true,
			ns: ["common", "home"],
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
