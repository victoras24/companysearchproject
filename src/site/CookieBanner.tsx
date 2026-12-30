import { useSyncExternalStore } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { consent } from "@/lib/consent";

/** Asks every visitor once whether Google Analytics may set cookies, and whether Google Ads may too. */
export function CookieBanner() {
	const open = useSyncExternalStore(consent.subscribe, consent.needsChoice);
	const { t } = useTranslation();
	if (!open) return null;

	const button = "h-10 cursor-pointer rounded-full px-5 text-[14px] font-semibold transition-colors";
	return (
		<div
			role="dialog"
			aria-live="polite"
			aria-label={t("cookies.label")}
			className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[640px] rounded-2xl border border-border bg-surface p-5 shadow-lg sm:inset-x-6 sm:bottom-6"
		>
			<p className="m-0 text-[14px] leading-[1.55] text-text2">
				{t("cookies.text")}{" "}
				<Link to="/legal-disclaimer#cookies" className="text-primary-text underline hover:text-deep">
					{t("cookies.policy")}
				</Link>
			</p>
			<div className="mt-4 flex flex-wrap justify-end gap-2.5">
				<button
					type="button"
					onClick={() => consent.choose("none")}
					className={`${button} border border-input bg-surface text-ink hover:border-border-strong`}
				>
					{t("cookies.reject")}
				</button>
				<button
					type="button"
					onClick={() => consent.choose("analytics")}
					className={`${button} border border-input bg-surface text-ink hover:border-border-strong`}
				>
					{t("cookies.analyticsOnly")}
				</button>
				<button type="button" onClick={() => consent.choose("all")} className={`${button} bg-primary text-white hover:bg-primary-hover`}>
					{t("cookies.accept")}
				</button>
			</div>
		</div>
	);
}

/** A footer link that reopens the banner. */
export function CookieSettingsLink({ className }: { className?: string }) {
	const { t } = useTranslation();
	return (
		<button type="button" onClick={() => consent.openSettings()} className={`cursor-pointer text-left ${className ?? ""}`}>
			{t("cookies.settings")}
		</button>
	);
}
