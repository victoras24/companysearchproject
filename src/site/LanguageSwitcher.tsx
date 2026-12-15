import { useEffect, useId, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LANGUAGE_NAMES, LANGUAGES, pathIn, saveLanguage, useLanguage, type Language } from "@/i18n";

const SHORT: Record<Language, string> = { en: "EN", el: "ΕΛ", ru: "RU", de: "DE" };

/**
 * The languages, as links to this page in each, so search engines find them too. Following one
 * keeps the choice for the addresses that come without a prefix, such as an email's. Kept free of
 * a menu library: it is on every page, in the first download.
 */
export function LanguageSwitcher({ className = "", inline = false }: { className?: string; inline?: boolean }) {
	const { t } = useTranslation();
	const current = useLanguage();
	const [open, setOpen] = useState(false);
	const box = useRef<HTMLDivElement>(null);
	const listId = useId();

	useEffect(() => {
		if (!open) return;
		const away = (event: PointerEvent) => {
			if (!box.current?.contains(event.target as Node)) setOpen(false);
		};
		const escape = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpen(false);
		};
		document.addEventListener("pointerdown", away);
		document.addEventListener("keydown", escape);
		return () => {
			document.removeEventListener("pointerdown", away);
			document.removeEventListener("keydown", escape);
		};
	}, [open]);

	// In the phone menu: the languages side by side, as a menu there would be cut off.
	if (inline)
		return (
			<nav aria-label={t("language.choose")} className={`flex gap-1 ${className}`}>
				{LANGUAGES.map((language) => (
					<a
						key={language}
						href={pathIn(language)}
						hrefLang={language}
						lang={language}
						title={LANGUAGE_NAMES[language]}
						onClick={() => saveLanguage(language)}
						aria-current={language === current ? "true" : undefined}
						className={`grid h-10 min-w-10 place-items-center rounded-xl border px-2 font-sans text-[13px] font-semibold ${
							language === current ? "border-primary-border bg-tint text-primary-text" : "border-border text-text2"
						}`}
					>
						{SHORT[language]}
					</a>
				))}
			</nav>
		);

	return (
		<div ref={box} className={`relative flex-none ${className}`}>
			<button
				type="button"
				aria-label={t("language.choose")}
				aria-expanded={open}
				aria-controls={listId}
				onClick={() => setOpen((was) => !was)}
				className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-transparent px-2.5 text-[13px] font-semibold text-text2 transition-colors duration-200 hover:bg-hover"
			>
				<Globe className="size-[15px]" />
				{SHORT[current]}
			</button>
			<ul
				id={listId}
				hidden={!open}
				className="absolute top-[calc(100%+6px)] right-0 z-30 m-0 min-w-[150px] list-none rounded-xl border border-border bg-surface p-1 font-sans text-[14px] shadow-lg"
			>
				{LANGUAGES.map((language) => (
					<li key={language}>
						<a
							href={pathIn(language)}
							hrefLang={language}
							lang={language}
							onClick={() => saveLanguage(language)}
							aria-current={language === current ? "true" : undefined}
							className={`block rounded-lg px-3 py-2 text-ink hover:bg-hover ${language === current ? "font-semibold" : "font-normal"}`}
						>
							{LANGUAGE_NAMES[language]}
						</a>
					</li>
				))}
			</ul>
		</div>
	);
}
