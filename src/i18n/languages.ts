// Which language a page is in. English pages keep the addresses they have always had; Greek,
// Russian and German pages sit under /el, /ru and /de, so search engines can find each language on its own.

export const LANGUAGES = ["en", "el", "ru", "de"] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = "en";

/** Each language's name, written in that language, for the switcher. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: "English", el: "Ελληνικά", ru: "Русский", de: "Deutsch" };

/** Where the visitor's own choice of language is kept. */
export const SAVED_LANGUAGE_KEY = "language";

const PREFIXED = LANGUAGES.filter((language) => language !== DEFAULT_LANGUAGE);

export const isLanguage = (value: unknown): value is Language => LANGUAGES.includes(value as Language);

/** The language of an address: its first segment when that is /el, /ru or /de, else English. */
export function languageOfPath(pathname: string): Language {
	const first = pathname.split("/")[1];
	return PREFIXED.find((language) => language === first) ?? DEFAULT_LANGUAGE;
}

/** An address without its language prefix. */
export function withoutLanguage(pathname: string): string {
	const language = languageOfPath(pathname);
	if (language === DEFAULT_LANGUAGE) return pathname;
	return pathname.slice(language.length + 1) || "/";
}

/** An address, which has no prefix, in a language. */
export function inLanguage(pathname: string, language: Language): string {
	if (language === DEFAULT_LANGUAGE) return pathname;
	return pathname === "/" ? `/${language}` : `/${language}${pathname}`;
}

/** The router's base for a language. */
export const basenameOf = (language: Language) => inLanguage("/", language);

type Place = { pathname: string; search: string; hash: string };

/** The same page in another language. */
export const switchPath = ({ pathname, search, hash }: Place, language: Language) =>
	inLanguage(withoutLanguage(pathname), language) + search + hash;

/**
 * The language a visit starts in. A prefix in the address decides; without one, the language the
 * visitor chose before, or else the first of their browser's languages the site has. An address
 * that is not in that language is to be replaced by the one that is (`redirect`).
 */
export function chooseStartLanguage(visit: Place & { saved: string | null; browser: readonly string[] }): {
	language: Language;
	redirect?: string;
} {
	const fromPath = languageOfPath(visit.pathname);
	if (fromPath !== DEFAULT_LANGUAGE) return { language: fromPath };

	const fromBrowser = visit.browser.map((tag) => tag.toLowerCase().split("-")[0]).find(isLanguage);
	const language = isLanguage(visit.saved) ? visit.saved : (fromBrowser ?? DEFAULT_LANGUAGE);
	if (language === DEFAULT_LANGUAGE) return { language };
	return { language, redirect: switchPath(visit, language) };
}

/** The canonical address of a page (given without prefix) and its addresses in every language. */
export function headLinks(pathname: string, language: Language, origin: string) {
	const href = (l: Language) => origin + inLanguage(pathname, l);
	return {
		canonical: href(language),
		alternates: [
			...LANGUAGES.map((l) => ({ hreflang: l as string, href: href(l) })),
			{ hreflang: "x-default", href: href(DEFAULT_LANGUAGE) },
		],
	};
}
