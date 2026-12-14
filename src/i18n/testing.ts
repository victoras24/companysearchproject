import i18n from "i18next";
import type { Language } from "./languages";

const files = import.meta.glob<Record<string, unknown>>("./locales/*/*.json", { eager: true, import: "default" });

/** For a test: every text of a language loaded, and that language the one in use until the test ends. */
export async function inLanguage(language: Language) {
	for (const [path, texts] of Object.entries(files)) {
		const [, , lang, file] = path.split("/");
		if (lang === language) i18n.addResourceBundle(language, file.replace(".json", ""), texts, true, true);
	}
	await i18n.changeLanguage(language);
}
