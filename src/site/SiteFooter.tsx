import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Reveal } from "./motion";
import { CookieSettingsLink } from "./CookieBanner";

const year = new Date().getFullYear();

/** The line every website page ends with. */
export function SiteFooter() {
	const { t } = useTranslation();
	return (
		<footer className="border-t border-border bg-surface">
			<div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-x-6 gap-y-3 px-[clamp(16px,4vw,28px)] py-7 text-[13.5px] text-muted-foreground">
				<span>© {year} Company Search Cyprus · {t("footer.source")}</span>
				<div className="flex flex-wrap gap-5">
					<Link to="/blog" className="hover:text-ink">{t("nav.blog")}</Link>
					<Link to="/legal-disclaimer" className="hover:text-ink">{t("footer.disclaimer")}</Link>
					<Link to="/terms" className="hover:text-ink">{t("footer.terms")}</Link>
					<CookieSettingsLink className="hover:text-ink" />
				</div>
			</div>
		</footer>
	);
}

const column = "flex flex-col gap-2.5";
const heading = "text-[13px] font-semibold text-ink";
const link = "text-[14px] text-muted-foreground hover:text-ink";

/** The home page's footer, with every part of the site in it. */
export function HomeFooter() {
	const { t } = useTranslation();
	return (
		<footer className="border-t border-border bg-surface">
			<Reveal className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,28px)] pt-14 pb-7">
				<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,160px),1fr))] gap-9">
					<div className="flex min-w-0 flex-col gap-3 sm:col-span-2">
						<div className="flex items-center gap-2.5">
							<img src="/logo.png" alt="" className="block size-[26px]" />
							<span className="font-display text-[16px] font-semibold">Company Search Cyprus</span>
						</div>
						<p className="m-0 max-w-[300px] text-[14px] leading-[1.55] text-muted-foreground">
							{t("footer.tagline")}
						</p>
						<a href="mailto:support@companysearchcyprus.com" className="text-[14px] text-primary-text hover:text-deep">
							support@companysearchcyprus.com
						</a>
					</div>
					<div className={column}>
						<div className={heading}>{t("footer.website")}</div>
						<Link to="/#search" className={link}>{t("footer.companySearch")}</Link>
						<Link to="/#reports" className={link}>{t("nav.reports")}</Link>
						<Link to="/#plans" className={link}>{t("nav.plans")}</Link>
						<Link to="/blog" className={link}>{t("nav.blog")}</Link>
					</div>
					<div className={column}>
						<div className={heading}>{t("footer.webApp")}</div>
						<Link to="/login" className={link}>{t("nav.logIn")}</Link>
						<Link to="/app/saved" className={link}>{t("footer.favourites")}</Link>
						<Link to="/app/groups" className={link}>{t("footer.organiser")}</Link>
						<Link to="/app/tracking" className={link}>{t("footer.tracking")}</Link>
					</div>
					<div className={column}>
						<div className={heading}>{t("footer.legal")}</div>
						<Link to="/legal-disclaimer" className={link}>{t("footer.disclaimer")}</Link>
						<Link to="/terms" className={link}>{t("footer.terms")}</Link>
						<CookieSettingsLink className={link} />
					</div>
				</div>
				<div className="mt-11 flex flex-wrap justify-between gap-3 border-t border-divider pt-5 text-[13px] text-muted-foreground">
					<span>© {year} Company Search Cyprus</span>
					<span>{t("footer.source")}</span>
				</div>
			</Reveal>
		</footer>
	);
}
