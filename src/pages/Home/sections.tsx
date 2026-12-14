import { useEffect, useState } from "react";
import { Link } from "react-router";
import { observer } from "mobx-react";
import { useTranslation } from "react-i18next";
import { auth } from "@/auth";
import { checkout, reportPrice } from "@/checkout";
import { planLabel, plans, priceText, type PlanOffer } from "@/plans";
import { Reveal } from "@/site/motion";
import { eyebrow, primaryPill } from "@/site/ui";
import type { NavId } from "@/site/SiteHeader";
import type { TFunction } from "i18next";

const sectionHeading =
	"m-0 font-display font-semibold tracking-[-0.03em] text-balance text-[clamp(34px,4.4vw,54px)] leading-[1.04]";

const REPORT_CONTENTS = ["officials", "address", "names", "documents", "mortgages"] as const;

/** What the Full Company Report holds and costs. */
export const ReportsSection = observer(({ onNavigate }: { onNavigate: (id: NavId) => void }) => {
	useEffect(() => checkout.loadPrice(), []);
	const { t } = useTranslation("home");

	return (
		<section id="reports" className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,28px)] pt-[140px] pb-10">
			<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-12">
				<Reveal>
					<div className={`${eyebrow} text-[13.5px]`}>{t("reports.eyebrow")}</div>
					<h2 className={`${sectionHeading} mt-3.5`}>{t("reports.title")}</h2>
					<p className="mt-5 mb-0 max-w-[440px] text-[17px] leading-[1.6] text-muted-foreground">
						{t("reports.lead")}
					</p>
				</Reveal>
				<Reveal
					delay={150}
					className="min-w-0 rounded-[28px] border border-border bg-surface p-[clamp(22px,5vw,36px)] shadow-[0_30px_80px_-40px_rgba(15,31,25,0.25)]"
				>
					<div className="flex flex-col gap-2.5">
						<div className="text-[19px] font-semibold">{t("reports.name")}</div>
						<div className="flex flex-wrap items-baseline gap-1.5">
							<span className="font-display text-[clamp(36px,9vw,46px)] leading-none font-semibold tracking-[-0.03em]">
								{reportPrice()}
							</span>
							<span className="text-[14px] text-muted-foreground">{t("reports.perCompany")}</span>
						</div>
					</div>
					<div className="mt-6 flex flex-col gap-3">
						{REPORT_CONTENTS.map((line) => (
							<div key={line} className="flex items-center gap-3 text-[15.5px]">
								<span className="size-2 flex-none rounded-full bg-primary" />
								{t(`reports.contents.${line}`)}
							</div>
						))}
					</div>
					<button
						type="button"
						onClick={() => onNavigate("search")}
						className="mt-[30px] block w-full cursor-pointer rounded-[14px] bg-primary p-[15px] text-center text-[15.5px] font-semibold text-white transition-colors hover:bg-primary-hover"
					>
						{t("reports.order")}
					</button>
					<div className="mt-3.5 text-center text-[13.5px] text-muted-foreground">
						{t("reports.account")}
					</div>
				</Reveal>
			</div>
		</section>
	);
});

// What the plans are when the backend has not listed them yet.
const USUAL_PLANS: PlanOffer[] = [
	{ plan: "free", slots: 1, swapsAMonth: 0, price: null },
	{ plan: "basic", slots: 5, swapsAMonth: 0, price: { amount: 3.99, currency: "eur" } },
	{ plan: "starter", slots: 25, swapsAMonth: 5, price: { amount: 9, currency: "eur" } },
	{ plan: "pro", slots: 150, swapsAMonth: 20, price: { amount: 29, currency: "eur" } },
];

const POPULAR = "starter";

const swapsLine = (offer: PlanOffer, t: TFunction<"home">) =>
	offer.plan === "free"
		? t("plans.freeLine")
		: offer.swapsAMonth === 0
			? t("plans.noSwaps")
			: t("plans.swaps", { count: offer.swapsAMonth });

/** The tracking plans side by side; on a phone they stack as the page scrolls. */
export const PlansSection = observer(() => {
	useEffect(() => plans.load(), []);
	const { t } = useTranslation("home");

	const offers = plans.status === "loaded" && plans.offers.length > 0 ? plans.offers : USUAL_PLANS;
	const signedIn = auth.state.status === "signed-in";

	return (
		<section id="plans" className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,28px)] pt-[120px]">
			<Reveal className="flex flex-wrap items-end justify-between gap-6">
				<div>
					<div className={`${eyebrow} text-[13.5px]`}>{t("plans.eyebrow")}</div>
					<h2 className={`${sectionHeading} mt-3.5 max-w-[560px]`}>
						{t("plans.title")}
						<br />
						<span className="text-primary-text">{t("plans.titleAccent")}</span>
					</h2>
				</div>
				<p className="m-0 max-w-[400px] text-[17px] leading-normal text-muted-foreground">
					{t("plans.lead")}
				</p>
			</Reveal>
			<div className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-7 pb-6 md:gap-4 md:pb-0">
				{offers.map((offer, i) => {
					const popular = offer.plan === POPULAR;
					const price = offer.price ? priceText(offer).replace(" a month", "") : "€0";
					return (
						<div
							key={offer.plan}
							className="max-md:sticky max-md:shadow-[0_-12px_36px_-18px_rgba(15,31,25,0.28)]"
							style={{ top: 84 + i * 16 }}
						>
							<Reveal
								delay={i * 110}
								className={`flex h-full flex-col rounded-[24px] border p-7 ${
									popular ? "border-[#3A8A6E] bg-primary text-white" : "border-border bg-surface text-ink"
								}`}
							>
								<div className="flex min-h-[26px] items-center justify-between">
									<span
										className={`rounded-full px-3 py-1.5 font-display text-[13px] font-semibold tracking-[0.08em] uppercase ${
											popular ? "bg-white/[0.14] text-white" : "bg-tint text-primary-text"
										}`}
									>
										{planLabel(offer.plan)}
									</span>
									{popular && (
										<span className="rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-[#0E6B4F]">
											{t("plans.popular")}
										</span>
									)}
								</div>
								<div className="mt-4 flex items-baseline gap-1.5">
									<span className="font-display text-[42px] font-semibold tracking-[-0.03em]">{price}</span>
									<span className="text-[14px] opacity-75">{offer.price ? t("plans.perMonth") : t("plans.forever")}</span>
								</div>
								<div className="mt-[22px] flex items-baseline gap-1.5 whitespace-nowrap">
									<span className="font-display text-[20px] font-semibold">{offer.slots}</span>
									<span className="text-[14.5px] opacity-75">
										{t("plans.tracked", { count: offer.slots })}
									</span>
								</div>
								<div className={`my-5 h-px ${popular ? "bg-[#3A8A6E]" : "bg-border"}`} />
								<div className="flex-1 text-[14.5px] leading-normal">{swapsLine(offer, t)}</div>
								<Link
									to={signedIn ? "/app/plans" : "/signup"}
									className={`mt-6 rounded-[14px] border p-[13px] text-center text-[15px] font-semibold ${
										popular ? "border-white bg-white text-[#0A3B2C]" : "border-[#CFE0D7] bg-white text-[#0E6B4F]"
									}`}
								>
									{offer.plan === "free" ? t("plans.createFree") : t("plans.choose", { plan: planLabel(offer.plan) })}
								</Link>
							</Reveal>
						</div>
					);
				})}
			</div>
		</section>
	);
});

const FAQS = ["current", "report", "delivery", "account", "api"] as const;

export function FaqSection() {
	const [open, setOpen] = useState<number | null>(null);
	const { t } = useTranslation("home");

	return (
		<section id="faq" className="mx-auto max-w-[860px] px-[clamp(16px,4vw,28px)] pt-[120px]">
			<Reveal>
				<h2 className="m-0 text-center font-display text-[clamp(30px,3.8vw,46px)] leading-[1.06] font-semibold tracking-[-0.03em]">
					{t("faq.title")}
				</h2>
			</Reveal>
			<div className="mt-10 flex flex-col border-t border-border">
				{FAQS.map((item, i) => (
					<Reveal key={item} delay={80 + i * 70} className="border-b border-border">
						<button
							type="button"
							aria-expanded={open === i}
							onClick={() => setOpen(open === i ? null : i)}
							className="flex w-full cursor-pointer items-center justify-between gap-5 bg-transparent px-1 py-[22px] text-left font-display text-[19px] font-medium text-ink"
						>
							{t(`faq.items.${item}.q`)}
							<span
								aria-hidden
								className="grid size-[30px] flex-none place-items-center rounded-full bg-divider font-sans text-[18px] text-primary-text transition-transform duration-300"
								style={{ transform: open === i ? "rotate(45deg)" : "none" }}
							>
								+
							</span>
						</button>
						<div
							className="grid transition-[grid-template-rows] duration-[350ms] ease-[cubic-bezier(.2,.8,.2,1)]"
							style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}
						>
							<div className="min-h-0 overflow-hidden" inert={open !== i}>
								<p className="m-0 max-w-[700px] px-1 pb-6 text-[16.5px] leading-[1.65] text-muted-foreground">{t(`faq.items.${item}.a`)}</p>
							</div>
						</div>
					</Reveal>
				))}
			</div>
		</section>
	);
}

/** The closing band: where monitoring lives. */
export const AppBand = observer(() => {
	const signedIn = auth.state.status === "signed-in";
	const { t } = useTranslation();

	return (
		<section className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,28px)] py-[100px]">
			<Reveal className="flex flex-col items-center rounded-[32px] bg-tint px-[clamp(20px,5vw,40px)] py-[72px] text-center">
				<h2 className="m-0 max-w-[640px] font-display text-[clamp(30px,3.8vw,46px)] leading-[1.06] font-semibold tracking-[-0.03em] text-balance">
					{t("band.title", { ns: "home" })}
				</h2>
				<p className="mt-4 mb-0 max-w-[640px] text-[17px] leading-normal text-balance text-text2">
					{t("band.lead", { ns: "home" })}
				</p>
				<div className="mt-8 flex flex-wrap justify-center gap-2.5">
					{signedIn ? (
						<Link to="/app/tracking" className={`${primaryPill} px-[26px] py-3.5 text-[15.5px]`}>
							{t("nav.openApp")}
						</Link>
					) : (
						<>
							<Link to="/signup" className={`${primaryPill} px-[26px] py-3.5 text-[15.5px]`}>
								{t("nav.signUp")}
							</Link>
							<Link to="/login" className="rounded-full bg-surface px-[26px] py-3.5 text-[15.5px] font-semibold text-deep">
								{t("nav.logIn")}
							</Link>
						</>
					)}
				</div>
			</Reveal>
		</section>
	);
});
