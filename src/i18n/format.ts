import type { Language } from "./languages";

// Dates, numbers and money written the way each language writes them.

const LOCALES: Record<Language, string> = { en: "en-GB", el: "el-GR", ru: "ru-RU", de: "de-DE" };

/** The locale a language's dates and numbers are written in, for formats this module does not make. */
export const localeOf = (language: Language) => LOCALES[language];

const cache = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();
const cached = <T extends Intl.DateTimeFormat | Intl.NumberFormat>(key: string, make: () => T): T => {
	if (!cache.has(key)) cache.set(key, make());
	return cache.get(key) as T;
};

const toDate = (value: Date | string | null | undefined): Date | null => {
	if (!value) return null;
	const date = typeof value === "string" ? new Date(value) : value;
	return Number.isNaN(date.getTime()) ? null : date;
};

const dateIn = (language: Language, month: "short" | "long") =>
	cached(
		`date/${month}/${language}`,
		() => new Intl.DateTimeFormat(LOCALES[language], { day: "numeric", month, year: "numeric", timeZone: "UTC" })
	);

/** A day such as "12 Oct 2026", "12 Οκτ 2026" or "12 окт. 2026 г."; empty for no date or a bad one. */
export function formatDate(value: Date | string | null | undefined, language: Language): string {
	const date = toDate(value);
	return date ? dateIn(language, "short").format(date) : "";
}

/** A day with its month in full, such as "12 October 2026" or "12 Οκτωβρίου 2026"; empty for no date or a bad one. */
export function formatLongDate(value: Date | string | null | undefined, language: Language): string {
	const date = toDate(value);
	return date ? dateIn(language, "long").format(date) : "";
}

export function formatNumber(value: number, language: Language): string {
	return cached(`number/${language}`, () => new Intl.NumberFormat(LOCALES[language])).format(value);
}

/** An amount of money, such as "€39.99" or "39,99 €". */
export function formatMoney(amount: number, currency: string, language: Language): string {
	const code = currency.toUpperCase();
	return cached(`money/${code}/${language}`, () => new Intl.NumberFormat(LOCALES[language], { style: "currency", currency: code })).format(
		amount
	);
}
