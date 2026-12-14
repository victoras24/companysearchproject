import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { observer } from "mobx-react";
import { Trans, useTranslation } from "react-i18next";
import { Check, X } from "lucide-react";
import { toggleTrack } from "@/app/actions";
import { APP } from "@/app/routes";
import { box, CompanyLink, Page, PageHeader, pill, roundButton, Spinner, textLink } from "@/app/ui";
import { auth } from "@/auth";
import { checkout, formatPrice, formatVatIncluded, returningSession } from "@/checkout";
import { useCartStore } from "@/context/CartStore";
import { tracking } from "@/tracking";

const centred = "mx-auto mt-5 max-w-[520px] text-center";
const centredTitle = "mt-[18px] mb-0 text-[26px] font-bold tracking-[-0.025em]";
const centredBody = "mt-2 mb-0 text-[14px] leading-normal text-muted-foreground";

/** The reports chosen, and the way to pay for them. */
const Contents = observer(({ canceled }: { canceled: boolean }) => {
	const { t } = useTranslation("app");
	const cart = useCartStore();
	const email = auth.state.status === "signed-in" ? auth.state.profile.email : null;

	const { price, state } = checkout;
	const items = cart.cartItems;
	const reports = items.length;
	const pending = state.status === "pending";
	const total = price ? formatPrice(price, reports) : "—";

	if (reports === 0) {
		return (
			<Page>
				<div className="px-5 py-[60px] text-center">
					<div className="text-[20px] font-semibold">{t("cart.empty")}</div>
					<p className="mt-1.5 mb-0 text-[14px] text-muted-foreground">{t("cart.emptyText")}</p>
					<Link to={APP.search} className={`${pill({ tone: "accent" })} mt-4`}>
						{t("cart.searchCompanies")}
					</Link>
				</div>
			</Page>
		);
	}

	return (
		<Page>
			<PageHeader title={t("cart.title")} subtitle={email ? t("cart.subtitle", { email }) : t("cart.subtitleNoEmail")} />

			{canceled && (
				<div className="mt-[22px] rounded-xl bg-warn-bg px-4 py-3 text-[13.5px] leading-normal text-warn-fg">
					{t("cart.canceled")}
				</div>
			)}

			<div className="mt-6 grid grid-cols-1 items-start gap-5 min-[1120px]:grid-cols-[minmax(0,1fr)_320px]">
				<div className="min-w-0">
					<div className={`${box} px-4`}>
						{items.map((item) => (
							<div
								key={`${item.organisationTypeCode}/${item.registrationNo}`}
								className="flex items-center gap-3 border-t border-divider py-3 first:border-t-0"
							>
								<div className="min-w-0 flex-1">
									<CompanyLink company={item} from={t("cart.title")} className="text-[14.5px] font-medium whitespace-normal" />
									<div className="mt-0.5 text-[12.5px] text-muted-foreground">
										<span className="app-mono text-[12px]">{item.registrationNo}</span> · {t("cart.report")}
									</div>
								</div>
								{price && <span className="text-[14px]">{formatPrice(price)}</span>}
								<button type="button" aria-label={t("cart.remove")} onClick={() => cart.removeItem(item, { announce: false })} className={roundButton}>
									<X className="size-2.5" strokeWidth={3} />
								</button>
							</div>
						))}
					</div>
					<Link to={APP.search} className="mt-3 inline-block cursor-pointer px-1 py-2 text-[13.5px] text-primary-text hover:opacity-80">
						{t("cart.addAnother")}
					</Link>
				</div>

				<aside className="min-w-0 min-[1120px]:sticky min-[1120px]:top-6">
					<div className="rounded-[14px] bg-surface px-5 py-[18px] shadow-[0_0_0_1px_var(--border)]">
						<div className="flex justify-between gap-3 text-[14px]">
							<span className="text-muted-foreground">{t("cart.reports", { count: reports })}</span>
							<span>{total}</span>
						</div>
						<div className="mt-2 flex justify-between gap-3 text-[14px]">
							<span className="text-muted-foreground">{t("cart.vat")}</span>
							<span>{price ? formatVatIncluded(price, reports) : "—"}</span>
						</div>
						<div className="my-3.5 h-px bg-divider" />
						<div className="flex items-baseline justify-between gap-3">
							<span className="text-[15px] font-semibold">{t("cart.total")}</span>
							<span className="text-[24px] font-semibold tracking-[-0.02em]">{total}</span>
						</div>
						<button
							type="button"
							disabled={pending}
							onClick={() => checkout.checkOut(items)}
							className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary text-[14px] font-medium text-primary-foreground disabled:cursor-default min-[860px]:h-[38px]"
						>
							{pending && <Spinner onAccent />}
							{pending ? t("cart.opening") : price ? t("cart.pay", { total }) : t("cart.payPlain")}
						</button>
						{state.status === "failed" && (
							<p role="alert" className="mt-2.5 mb-0 text-center text-[13px] text-danger">
								{state.message}
							</p>
						)}
						<div className="mt-2.5 text-center text-[12px] text-muted-foreground">{t("cart.secure")}</div>
					</div>
				</aside>
			</div>
		</Page>
	);
});

/** Back from the payment page: what came of it, as the backend says. */
const Returned = observer(({ search }: { search: string }) => {
	const { t } = useTranslation("app");
	const cart = useCartStore();
	const [session] = useState(() => returningSession(cart.clearCart));

	useEffect(() => {
		session.resolve(search);
		return () => session.dispose();
	}, [session, search]);

	const state = session.state;

	if (state.status === "paid") {
		const count = state.items.length;
		const email = state.buyerEmail ?? (auth.state.status === "signed-in" ? auth.state.profile.email : null);

		return (
			<Page>
				<div className={centred}>
					<div className="app-pop mx-auto grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
						<Check className="size-6" strokeWidth={2.6} />
					</div>
					<h1 className={centredTitle}>{t("cart.confirmed")}</h1>
					<p className={centredBody}>{email ? t("cart.preparingTo", { count, email }) : t("cart.preparing", { count })}</p>
					{count > 0 && (
						<div className={`${box} mt-[22px] px-4 text-left`}>
							{state.items.map((item) => {
								const canTrack = item.organisationTypeCode !== null && tracking.availability(item) !== "tracked";
								return (
									<div
										key={`${item.organisationTypeCode}/${item.registrationNo}`}
										className="flex items-center gap-3 border-t border-divider py-[11px] first:border-t-0"
									>
										<div className="min-w-0 flex-1 text-[14px]">{item.organisationName}</div>
										<span className="text-[12.5px] whitespace-nowrap text-muted-foreground">{t("cart.inPreparation")}</span>
										{canTrack && (
											<button type="button" onClick={() => toggleTrack(item)} className={textLink}>
												{t("cart.track")}
											</button>
										)}
									</div>
								);
							})}
						</div>
					)}
					<div className="app-mono mt-3 text-[12px] text-faint">{t("cart.invoice")}</div>
					<div className="mt-5 flex justify-center gap-2">
						<Link to={APP.search} className={pill()}>
							{t("cart.keepSearching")}
						</Link>
						<Link to={APP.home} className={pill({ tone: "accent" })}>
							{t("cart.done")}
						</Link>
					</div>
				</div>
			</Page>
		);
	}

	if (state.status === "confirming") {
		return (
			<Page>
				<div className={centred}>
					{!state.takingLong && (
						<div className="flex justify-center pt-5">
							<Spinner />
						</div>
					)}
					<h1 className={centredTitle}>{state.takingLong ? t("cart.stillConfirming") : t("cart.confirming")}</h1>
					{state.takingLong && (
						<>
							<p className={centredBody}>{t("cart.stillText")}</p>
							<Link to={APP.home} className={`${pill()} mt-5`}>
								{t("cart.done")}
							</Link>
						</>
					)}
				</div>
			</Page>
		);
	}

	return (
		<Page>
			<div className={centred}>
				<h1 className={centredTitle}>{t("cart.unknown")}</h1>
				<p className={centredBody}>
					<Trans
						t={t}
						i18nKey="cart.unknownText"
						values={{ email: "support@companysearchcyprus.com" }}
						components={{ email: <a href="mailto:support@companysearchcyprus.com" className="text-primary-text" /> }}
					/>
				</p>
				<Link to={APP.cart} className={`${pill()} mt-5`}>
					{t("cart.backToCart")}
				</Link>
			</div>
		</Page>
	);
});

/** The cart inside the app, and where a signed-in buyer comes back to from the payment page. */
const AppCart = () => {
	const [search] = useSearchParams();

	if (search.has("session_id")) return <Returned search={`?${search.toString()}`} />;
	return <Contents canceled={search.get("canceled") === "true"} />;
};

export default AppCart;
