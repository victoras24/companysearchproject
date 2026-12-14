import { describe, expect, it } from "vitest";
import { LANGUAGES } from "./languages";

// Every translation file, by language and namespace.
const files = import.meta.glob<Record<string, unknown>>("./locales/*/*.json", { eager: true, import: "default" });

const PLURAL = /_(zero|one|two|few|many|other)$/;

/** Every key of a nested translation file, dotted, with its text. */
function flatten(tree: Record<string, unknown>, prefix = ""): Map<string, string> {
	const out = new Map<string, string>();
	for (const [key, value] of Object.entries(tree)) {
		const path = prefix ? `${prefix}.${key}` : key;
		if (typeof value === "string") out.set(path, value);
		else for (const [k, v] of flatten(value as Record<string, unknown>, path)) out.set(k, v);
	}
	return out;
}

const placeholders = (text: string) => [...text.matchAll(/\{\{\s*(\w+)\s*\}\}|<(\w+)\s*\/?>/g)].map((m) => m[1] ?? m[2]).sort();

const namespaces = [...new Set(Object.keys(files).map((path) => path.split("/")[3]))];
const file = (language: string, namespace: string) => files[`./locales/${language}/${namespace}`];

describe("translation files", () => {
	it("has namespaces", () => {
		expect(namespaces.length).toBeGreaterThan(0);
	});

	for (const namespace of namespaces) {
		const english = flatten(file("en", namespace));
		const base = (key: string) => key.replace(PLURAL, "");
		const englishBases = new Set([...english.keys()].map(base));
		const pluralBases = new Set([...english.keys()].filter((key) => PLURAL.test(key)).map(base));

		for (const language of LANGUAGES.filter((l) => l !== "en")) {
			describe(`${language}/${namespace}`, () => {
				const translated = file(language, namespace) ? flatten(file(language, namespace)) : new Map<string, string>();

				it("has every English text, and nothing else", () => {
					expect(new Set([...translated.keys()].map(base))).toEqual(englishBases);
				});

				it("has every plural form the language needs", () => {
					const forms = new Intl.PluralRules(language).resolvedOptions().pluralCategories;
					for (const key of pluralBases) for (const form of forms) expect(translated.has(`${key}_${form}`), `${key}_${form}`).toBe(true);
				});

				it("keeps every placeholder and tag of the English", () => {
					for (const [key, text] of translated) {
						const source = english.get(key) ?? english.get(`${base(key)}_other`) ?? "";
						expect(placeholders(text), key).toEqual(placeholders(source));
					}
				});

				it("leaves no text empty", () => {
					for (const [key, text] of translated) expect(text.trim(), key).not.toBe("");
				});
			});
		}
	}
});
