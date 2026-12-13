import { useSyncExternalStore } from "react";
import { Link } from "react-router";
import { consent } from "@/lib/consent";

/** Asks every visitor once whether Google Analytics may set cookies. */
export function CookieBanner() {
	const open = useSyncExternalStore(consent.subscribe, consent.needsChoice);
	if (!open) return null;

	const button = "h-10 cursor-pointer rounded-full px-5 text-[14px] font-semibold transition-colors";
	return (
		<div
			role="dialog"
			aria-live="polite"
			aria-label="Cookie consent"
			className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[640px] rounded-2xl border border-border bg-surface p-5 shadow-lg sm:inset-x-6 sm:bottom-6"
		>
			<p className="m-0 text-[14px] leading-[1.55] text-text2">
				We use essential storage to keep you signed in and remember your cart. With your permission, we also use Google
				Analytics cookies to understand how the site is used. You can change this any time from "Cookie settings" in the
				footer.{" "}
				<Link to="/legal-disclaimer#cookies" className="text-primary-text underline hover:text-deep">
					Cookie policy
				</Link>
			</p>
			<div className="mt-4 flex flex-wrap justify-end gap-2.5">
				<button
					type="button"
					onClick={() => consent.choose(false)}
					className={`${button} border border-input bg-surface text-ink hover:border-border-strong`}
				>
					Reject
				</button>
				<button type="button" onClick={() => consent.choose(true)} className={`${button} bg-primary text-white hover:bg-primary-hover`}>
					Accept
				</button>
			</div>
		</div>
	);
}

/** A footer link that reopens the banner. */
export function CookieSettingsLink({ className }: { className?: string }) {
	return (
		<button type="button" onClick={() => consent.openSettings()} className={`cursor-pointer text-left ${className ?? ""}`}>
			Cookie settings
		</button>
	);
}
