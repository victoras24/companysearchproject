import { useEffect } from "react";
import { useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { headLinks, useLanguage } from "./index";

const ORIGIN = "https://companysearchcyprus.com";

/** Keeps the document's language, title, description, canonical address and language alternates in step with the page. */
export function LanguageHead() {
	const { pathname } = useLocation();
	const language = useLanguage();
	const { t } = useTranslation();

	useEffect(() => {
		document.documentElement.lang = language;
		document.title = t("meta.title");
		document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.description"));
	}, [language, t]);

	useEffect(() => {
		const { canonical, alternates } = headLinks(pathname, language, ORIGIN);
		let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
		if (!link) {
			link = document.createElement("link");
			link.rel = "canonical";
			document.head.append(link);
		}
		link.href = canonical;

		document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((old) => old.remove());
		for (const { hreflang, href } of alternates) {
			const alternate = document.createElement("link");
			alternate.rel = "alternate";
			alternate.hreflang = hreflang;
			alternate.href = href;
			document.head.append(alternate);
		}
	}, [pathname, language]);

	return null;
}
