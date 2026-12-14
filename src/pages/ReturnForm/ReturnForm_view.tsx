import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { observer } from "mobx-react";
import { Check, Mail, RefreshCw, X } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { auth } from "@/auth";
import { routeFor } from "@/auth/credentials";
import { SessionLoader } from "@/auth/RequireUser";
import { returningSession } from "@/checkout";
import { useCartStore } from "@/context/CartStore";
import { Rise } from "@/site/motion";
import { SitePage } from "@/site/SitePage";
import { primaryPill } from "@/site/ui";

const title = "mt-6 mb-0 font-display text-[clamp(28px,4.4vw,42px)] leading-[1.08] font-semibold tracking-[-0.03em]";
const body = "mt-3 mb-0 text-[15.5px] leading-[1.55] text-pretty text-muted-foreground";
const outlinePill =
	"rounded-full border border-input bg-surface px-5 py-3 text-[15px] font-semibold text-ink hover:border-border-strong";

/** A buyer's return from the payment page. A signed-in buyer sees what came of it inside the app. */
const ReturnForm = observer(() => {
	const { search } = useLocation();
	const route = routeFor(auth.state);

	if (route === "loading") return <SessionLoader />;
	if (route === "page") return <Navigate to={`/app/cart${search}`} replace />;
	return <GuestReturn />;
});

const SUPPORT = "support@companysearchcyprus.com";

const GuestReturn = observer(() => {
	const { t } = useTranslation("cart");
	const { t: tc } = useTranslation();
	const cartStore = useCartStore();
	const [session] = useState(() => returningSession(cartStore.clearCart));

	useEffect(() => {
		session.resolve(window.location.search);
		return () => session.dispose();
	}, [session]);

	const state = session.state;

	const page = (content: React.ReactNode) => (
		<SitePage
			header={{ only: { to: "/", label: tc("page.continueSearching") } }}
			className="mx-auto w-full max-w-[1200px] px-[clamp(16px,4vw,28px)] pt-[clamp(28px,5vw,52px)] pb-[88px]"
		>
			<Rise className="mx-auto mt-[clamp(32px,8vw,80px)] max-w-[560px] text-center">{content}</Rise>
		</SitePage>
	);

	if (state.status === "confirming") {
		return page(
			state.takingLong ? (
				<>
					<div className="mx-auto grid size-[72px] place-items-center rounded-full bg-tint text-primary-text">
						<Mail className="size-[30px]" />
					</div>
					<h1 className={title}>{t("result.stillConfirming")}</h1>
					<p className={body}>{t("result.stillConfirmingText")}</p>
					<div className="mt-[26px] flex flex-wrap justify-center gap-2.5">
						<Link to="/" className={outlinePill}>
							{t("result.backToSearch")}
						</Link>
					</div>
				</>
			) : (
				<>
					<div className="mx-auto grid size-[72px] place-items-center rounded-full bg-tint text-primary-text">
						<RefreshCw className="size-[30px] animate-spin" />
					</div>
					<h1 className={title}>{t("result.confirming")}</h1>
				</>
			)
		);
	}

	if (state.status === "paid") {
		const count = state.items.length;
		const email = <span className="font-semibold break-all text-ink" />;
		return page(
			<>
				<div className="csc-pop mx-auto grid size-[72px] place-items-center rounded-full bg-primary text-white">
					<Check className="size-[30px]" strokeWidth={2.6} />
				</div>
				<h1 className={title}>{t("result.confirmed")}</h1>
				<p className={body}>
					{state.buyerEmail ? (
						<Trans t={t} i18nKey="result.preparingTo" count={count} values={{ email: state.buyerEmail }} components={{ email }} />
					) : (
						t("result.preparing", { count })
					)}
				</p>
				{state.items.length > 0 && (
					<div className="mt-7 rounded-[22px] border border-border bg-surface px-[22px] py-1.5 text-left">
						{state.items.map((item, i) => (
							<div
								key={`${item.organisationTypeCode}/${item.registrationNo}`}
								className={`flex items-center gap-3.5 py-3.5 ${i ? "border-t border-divider" : ""}`}
							>
								<div className="min-w-0 flex-1 text-[15px] font-semibold">{item.organisationName}</div>
								<span className="rounded-full bg-tint px-2.5 py-[5px] text-[12.5px] font-semibold whitespace-nowrap text-primary-text">
									{t("result.inPreparation")}
								</span>
							</div>
						))}
					</div>
				)}
				<div className="mt-3.5 font-mono text-[13px] text-faint">{t("result.invoice")}</div>
				<div className="mt-[26px] flex flex-wrap justify-center gap-2.5">
					<Link to="/" className={outlinePill}>
						{t("result.backToSearch")}
					</Link>
					<Link to="/signup" className={`${primaryPill} px-5 py-3 text-[15px]`}>
						{t("result.trackFree")}
					</Link>
				</div>
			</>
		);
	}

	if (state.status === "canceled") {
		return page(
			<>
				<div className="mx-auto grid size-[72px] place-items-center rounded-full bg-danger-tint text-danger">
					<X className="size-[30px]" strokeWidth={2.6} />
				</div>
				<h1 className={title}>{t("result.canceled")}</h1>
				<p className={body}>{t("result.canceledText")}</p>
				<div className="mt-[26px] flex flex-wrap justify-center gap-2.5">
					<Link to="/" className={outlinePill}>
						{t("result.backToSearch")}
					</Link>
					<Link to="/cart" className={`${primaryPill} px-5 py-3 text-[15px]`}>
						{t("result.backToCart")}
					</Link>
				</div>
			</>
		);
	}

	return page(
		<>
			<div className="mx-auto grid size-[72px] place-items-center rounded-full bg-tint text-primary-text">
				<RefreshCw className="size-[30px]" />
			</div>
			<h1 className={title}>{t("result.unknown")}</h1>
			<p className={body}>
				<Trans
					t={t}
					i18nKey="result.unknownText"
					values={{ email: SUPPORT }}
					components={{ email: <a href={`mailto:${SUPPORT}`} className="font-semibold text-primary-text" /> }}
				/>
			</p>
			<div className="mt-[26px] flex flex-wrap justify-center gap-2.5">
				<Link to="/" className={outlinePill}>
					{t("result.backToSearch")}
				</Link>
			</div>
		</>
	);
});

export default ReturnForm;
