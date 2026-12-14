import i18n from "i18next";

// Tests run in English, with every English text loaded, as the code outside components reads them.
const english = import.meta.glob<Record<string, unknown>>("./locales/en/*.json", { eager: true, import: "default" });
const resources = Object.fromEntries(Object.entries(english).map(([path, texts]) => [path.split("/").pop()!.replace(".json", ""), texts]));

await i18n.init({
	lng: "en",
	fallbackLng: "en",
	resources: { en: resources },
	defaultNS: "common",
	interpolation: { escapeValue: false },
});

// A test that switches language leaves the next one in English.
const { afterEach } = await import("vitest");
afterEach(async () => {
	if (i18n.language !== "en") await i18n.changeLanguage("en");
});
