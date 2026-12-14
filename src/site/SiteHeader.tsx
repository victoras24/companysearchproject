import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { observer } from "mobx-react";
import { useTranslation } from "react-i18next";
import { auth } from "@/auth";
import { useCartStore } from "@/context/CartStore";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";

export type NavId = "search" | "app" | "reports" | "plans";

/** A page of its own in the navigation, beside the sections of the home page. */
type PageId = "blog";

const NAV: Array<{ id: NavId } | { id: PageId; to: string }> = [
	{ id: "search" },
	{ id: "app" },
	{ id: "reports" },
	{ id: "plans" },
	{ id: "blog", to: "/blog" },
];

/** Where the web app starts for a signed-in user. */
export const APP_HOME = "/app";

type Props = {
	/** The section of the home page this page belongs to, or the one in view on the home page. */
	current?: NavId | PageId | null;
	/** On the home page: scrolls to the section instead of following the link. */
	onNavigate?: (id: NavId) => void;
	/** In place of the navigation and account links, one way back: the cart, legal pages. */
	only?: { to: string; label: string };
};

const SPRING = "cubic-bezier(.34,1.56,.64,1)";

/** The website's sticky header. */
export const SiteHeader = observer(({ current = null, onNavigate, only }: Props) => {
	const cart = useCartStore();
	const { t } = useTranslation();
	const [menuOpen, setMenuOpen] = useState(false);
	const [hovered, setHovered] = useState<NavId | PageId | null>(null);
	const [pressed, setPressed] = useState<NavId | null>(null);
	const [spots, setSpots] = useState<Partial<Record<NavId | PageId, { left: number; width: number }>>>({});
	const navRef = useRef<HTMLElement>(null);

	// The session is enough for these links; the profile can arrive after them.
	const signedIn = auth.hasSession === true;
	const signedOut = auth.hasSession === false;
	const checking = auth.hasSession === null;

	// Where each link sits, for the pill that slides behind them.
	useLayoutEffect(() => {
		const measure = () => {
			const next: typeof spots = {};
			navRef.current?.querySelectorAll<HTMLElement>("[data-nav]").forEach((link) => {
				next[link.dataset.nav as NavId | PageId] = { left: link.offsetLeft, width: link.offsetWidth };
			});
			setSpots(next);
		};
		measure();
		document.fonts?.ready.then(measure);
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, []);

	// The pill jumps to a clicked link at once, and lets go when the scroll has taken over.
	useEffect(() => {
		if (pressed === null) return;
		const timer = setTimeout(() => setPressed(null), 1400);
		return () => clearTimeout(timer);
	}, [pressed]);

	const active = pressed ?? current;
	const spot = spots[hovered ?? active ?? ("" as NavId)];

	const follow = (id: NavId | PageId) => (event: React.MouseEvent) => {
		setMenuOpen(false);
		if (!onNavigate || id === "blog") return;
		event.preventDefault();
		setPressed(id);
		onNavigate(id);
	};

	const cartPill = (shape: string) =>
		cart.itemCount > 0 && (
			<Link
				to="/cart"
				className={`inline-flex items-center gap-2 bg-tint font-semibold leading-none text-primary-text ${shape}`}
			>
				{t("nav.cart")}
				<span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[12px] text-white">
					{cart.itemCount}
				</span>
			</Link>
		);

	return (
		<header className="sticky top-0 z-20 border-b border-border bg-[var(--header)] backdrop-blur-[14px]">
			<div className="mx-auto flex max-w-[1200px] items-center gap-2 px-[clamp(16px,4vw,28px)] py-3.5 md:gap-4">
				<Logo />

				{only ? (
					<Link to={only.to} className="ml-auto text-[14.5px] whitespace-nowrap text-text2 hover:text-ink">
						{only.label}
					</Link>
				) : (
					<>
						<nav
							ref={navRef}
							onMouseLeave={() => setHovered(null)}
							className="relative ml-1.5 hidden flex-1 gap-1 text-[14.5px] md:flex"
						>
							<span
								aria-hidden
								className="pointer-events-none absolute top-1/2 -mt-[17px] h-[34px] rounded-full bg-tint"
								style={{
									left: spot?.left ?? 0,
									width: spot?.width ?? 0,
									opacity: spot ? 1 : 0,
									transition: `left .5s ${SPRING}, width .5s ${SPRING}, opacity .3s ease`,
								}}
							/>
							{NAV.map(({ id, ...page }) => (
								<Link
									key={id}
									to={"to" in page ? page.to : `/#${id}`}
									data-nav={id}
									onClick={follow(id)}
									onMouseEnter={() => setHovered(id)}
									className={`relative rounded-full px-3 py-2 transition-colors duration-200 ${
										active === id ? "font-semibold text-ink" : "text-text2"
									}`}
								>
									{t(`nav.${id}`)}
								</Link>
							))}
						</nav>

						<div className="ml-auto hidden items-center gap-2.5 md:flex">
							{cartPill("rounded-full px-3.5 py-2.5 text-[14.5px]")}
							{signedOut && (
								<>
									<Link to="/login" className="inline-flex items-center px-3.5 py-2.5 text-[14.5px] leading-none text-ink">
										{t("nav.logIn")}
									</Link>
									<Link
										to="/signup"
										className="inline-flex items-center rounded-full bg-primary px-[18px] py-2.5 text-[14.5px] leading-none font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover"
									>
										{t("nav.signUp")}
									</Link>
								</>
							)}
							{signedIn && (
								<Link
									to={APP_HOME}
									className="inline-flex items-center rounded-full bg-primary px-[18px] py-2.5 text-[14.5px] leading-none font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover"
								>
									{t("nav.openApp")}
								</Link>
							)}
							{checking && (
								<Placeholder className="inline-flex items-center rounded-full px-[18px] py-2.5 text-[14.5px] leading-none font-semibold whitespace-nowrap" />
							)}
						</div>

						<div className="ml-auto flex items-center md:hidden">
							{cartPill("h-11 rounded-xl px-3 text-[14px]")}
						</div>
					</>
				)}

				{/* A phone's header has no room for it beside the cart and the menu button: it is in the menu there. */}
				<LanguageSwitcher className={only ? "" : "max-md:hidden"} />
				<ThemeToggle className={only ? "" : "max-md:hidden"} />

				{!only && (
					<button
						type="button"
						aria-label={t("nav.menu")}
						aria-expanded={menuOpen}
						onClick={() => setMenuOpen((open) => !open)}
						className="flex size-11 flex-none cursor-pointer flex-col items-center justify-center gap-[5px] rounded-xl border border-border bg-transparent md:hidden"
					>
						<span
							className="h-[1.5px] w-4 bg-ink transition-transform duration-300"
							style={{ transform: menuOpen ? "translateY(3.25px) rotate(45deg)" : "none" }}
						/>
						<span
							className="h-[1.5px] w-4 bg-ink transition-transform duration-300"
							style={{ transform: menuOpen ? "translateY(-3.25px) rotate(-45deg)" : "none" }}
						/>
					</button>
				)}
			</div>

			{!only && (
				<div
					className="grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)] md:hidden"
					style={{ gridTemplateRows: menuOpen ? "1fr" : "0fr" }}
				>
					<div className="min-h-0 overflow-hidden" inert={!menuOpen}>
						<div
							className="flex flex-col px-5 pt-1 pb-5 font-display text-[18px] font-medium transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)]"
							style={{ opacity: menuOpen ? 1 : 0, transform: menuOpen ? "none" : "translateY(-8px)" }}
						>
							{NAV.map(({ id, ...page }) => (
								<Link key={id} to={"to" in page ? page.to : `/#${id}`} onClick={follow(id)} className="border-b border-border py-3.5 text-ink">
									{t(`nav.${id}`)}
								</Link>
							))}
							<div className="flex items-center justify-between border-b border-border py-2.5 text-ink">
								{t("language.label")}
								<LanguageSwitcher inline />
							</div>
							<div className="flex items-center justify-between border-b border-border py-2.5 text-ink">
								{t("nav.appearance")}
								<ThemeToggle />
							</div>
							<div className="mt-4 flex gap-2 font-sans text-[14px] font-semibold">
								{signedOut && (
									<>
										<Link
											to="/login"
											className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-border px-3.5 py-[11px] text-center leading-[1.2] text-ink"
										>
											{t("nav.logIn")}
										</Link>
										<Link
											to="/signup"
											className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-primary px-3.5 py-[11px] text-center leading-[1.2] text-white"
										>
											{t("nav.signUp")}
										</Link>
									</>
								)}
								{signedIn && (
									<Link
										to={APP_HOME}
										className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-primary px-3.5 py-[11px] text-center leading-[1.2] text-white"
									>
										{t("nav.openApp")}
									</Link>
								)}
								{checking && (
									<Placeholder className="flex min-h-11 flex-1 items-center justify-center rounded-full px-3.5 py-[11px] text-center leading-[1.2]" />
								)}
							</div>
						</div>
					</div>
				</div>
			)}
		</header>
	);
});

/** Holds the place of the account links while it is not known yet whether someone is signed in. */
function Placeholder({ className }: { className: string }) {
	const { t } = useTranslation();
	return (
		<span aria-hidden className={`bg-tint text-transparent select-none motion-safe:animate-pulse ${className}`}>
			{t("nav.openApp")}
		</span>
	);
}
