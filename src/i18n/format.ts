import type { Language } from "./languages";

// Dates and numbers written the way each language writes them.

const LOCALES: Record<Language, string> = { en: "en-GB", el: "el-GR", ru: "ru-RU" };

const dates = new Map<Language, Intl.DateTimeFormat>();
const numbers = new Map<Language, Intl.NumberFormat>();

/** A day such as "12 Oct 2026", "12 Οκτ 2026" or "12 окт. 2026 г."; empty for no date or a bad one. */
export function formatDate(value: Date | string | null | undefined, language: Language): string {
	if (!value) return "";
	const date = typeof value === "string" ? new Date(value) : value;
	if (Number.isNaN(date.getTime())) return "";
	if (!dates.has(language))
		dates.set(language, new Intl.DateTimeFormat(LOCALES[language], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }));
	return dates.get(language)!.format(date);
}

export function formatNumber(value: number, language: Language): string {
	if (!numbers.has(language)) numbers.set(language, new Intl.NumberFormat(LOCALES[language]));
	return numbers.get(language)!.format(value);
}
