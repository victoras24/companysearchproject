import { describe, expect, it } from "vitest";
import { basenameOf, chooseStartLanguage, headLinks, languageOfPath, switchPath, withoutLanguage } from "./languages";

describe("languageOfPath", () => {
	it("reads the language from the first segment", () => {
		expect(languageOfPath("/el")).toBe("el");
		expect(languageOfPath("/el/cart")).toBe("el");
		expect(languageOfPath("/ru/app/saved")).toBe("ru");
		expect(languageOfPath("/de/company/1")).toBe("de");
	});

	it("is English without a prefix, or with a segment that only starts like one", () => {
		expect(languageOfPath("/")).toBe("en");
		expect(languageOfPath("/cart")).toBe("en");
		expect(languageOfPath("/elephant")).toBe("en");
		expect(languageOfPath("/en/cart")).toBe("en");
	});
});

describe("withoutLanguage", () => {
	it("drops the prefix", () => {
		expect(withoutLanguage("/el/cart")).toBe("/cart");
		expect(withoutLanguage("/ru")).toBe("/");
		expect(withoutLanguage("/de/blog")).toBe("/blog");
		expect(withoutLanguage("/design")).toBe("/design");
		expect(withoutLanguage("/cart")).toBe("/cart");
		expect(withoutLanguage("/elephant")).toBe("/elephant");
	});
});

describe("basenameOf", () => {
	it("is the router's base for a language", () => {
		expect(basenameOf("en")).toBe("/");
		expect(basenameOf("el")).toBe("/el");
	});
});

describe("switchPath", () => {
	it("moves the same page to another language, keeping query and hash", () => {
		expect(switchPath({ pathname: "/el/cart", search: "?a=1", hash: "#x" }, "ru")).toBe("/ru/cart?a=1#x");
		expect(switchPath({ pathname: "/cart", search: "", hash: "" }, "el")).toBe("/el/cart");
		expect(switchPath({ pathname: "/el", search: "", hash: "" }, "en")).toBe("/");
		expect(switchPath({ pathname: "/", search: "?q=bank", hash: "" }, "ru")).toBe("/ru?q=bank");
	});
});

describe("chooseStartLanguage", () => {
	const at = (pathname: string, extra: Partial<Parameters<typeof chooseStartLanguage>[0]> = {}) =>
		chooseStartLanguage({ pathname, search: "", hash: "", saved: null, browser: ["en-US"], ...extra });

	it("follows a prefix in the address over anything saved", () => {
		expect(at("/el/cart", { saved: "ru" })).toEqual({ language: "el" });
	});

	it("is English for an unprefixed address with nothing saved and an English browser", () => {
		expect(at("/cart")).toEqual({ language: "en" });
	});

	it("keeps English when English was chosen, whatever the browser", () => {
		expect(at("/cart", { saved: "en", browser: ["el-GR"] })).toEqual({ language: "en" });
	});

	it("sends an unprefixed address to the saved language, keeping query and hash", () => {
		expect(at("/auth/callback", { saved: "el", search: "?code=1", hash: "#t=2" })).toEqual({
			language: "el",
			redirect: "/el/auth/callback?code=1#t=2",
		});
	});

	it("falls back to the browser's languages when nothing is saved", () => {
		expect(at("/", { browser: ["fr-FR", "ru-RU", "el"] })).toEqual({ language: "ru", redirect: "/ru" });
		expect(at("/", { browser: ["de-AT", "ru-RU"] })).toEqual({ language: "de", redirect: "/de" });
		expect(at("/cart", { browser: ["el"] })).toEqual({ language: "el", redirect: "/el/cart" });
	});

	it("ignores a saved value that is not a language", () => {
		expect(at("/cart", { saved: "xx" })).toEqual({ language: "en" });
	});
});

describe("headLinks", () => {
	const origin = "https://companysearchcyprus.com";

	it("points the canonical at the page in its own language", () => {
		expect(headLinks("/blog", "el", origin).canonical).toBe(`${origin}/el/blog`);
		expect(headLinks("/", "en", origin).canonical).toBe(`${origin}/`);
		expect(headLinks("/", "ru", origin).canonical).toBe(`${origin}/ru`);
	});

	it("lists every language and English as the default", () => {
		expect(headLinks("/blog", "en", origin).alternates).toEqual([
			{ hreflang: "en", href: `${origin}/blog` },
			{ hreflang: "el", href: `${origin}/el/blog` },
			{ hreflang: "ru", href: `${origin}/ru/blog` },
			{ hreflang: "de", href: `${origin}/de/blog` },
			{ hreflang: "x-default", href: `${origin}/blog` },
		]);
	});
});
