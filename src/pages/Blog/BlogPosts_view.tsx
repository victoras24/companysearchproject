import React from "react";
import { Link, useParams } from "react-router";
import { observer } from "mobx-react";
import { Trans, useTranslation } from "react-i18next";
import { auth } from "@/auth";
import { Reveal, Rise } from "@/site/motion";
import { SitePage } from "@/site/SitePage";
import { primaryPill } from "@/site/ui";
import { POSTS, usePostTexts } from "./posts";

// The registrar's own way to a company's files, a step at a time. All but the last has a screenshot.
const STEPS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"] as const;
const SCREENSHOTS = 10;

const h2 = "font-display text-[28px] font-semibold tracking-[-0.02em]";
const paragraph = "mt-0 mb-5 text-[18px] leading-[1.75] text-pretty text-body2";

const BlogPost: React.FC = observer(() => {
	const { t } = useTranslation("blog");
	const { t: tc } = useTranslation();
	const texts = usePostTexts();
	const { slug } = useParams<{ slug: string }>();
	const post = POSTS.find((candidate) => candidate.slug === slug);
	const signedIn = auth.state.status === "signed-in";

	if (!post) {
		return (
			<SitePage header={{ current: "blog" }}>
				<div className="mx-auto mt-[clamp(40px,10vw,100px)] max-w-[520px] text-center">
					<h1 className="m-0 font-display text-[clamp(28px,4vw,38px)] font-semibold tracking-[-0.03em]">{t("notFound.title")}</h1>
					<p className="mt-2.5 mb-0 text-[15.5px] leading-[1.55] text-muted-foreground">
						{t("notFound.text")}
					</p>
					<Link to="/blog" className={`${primaryPill} mt-6 px-[22px] py-[13px] text-[15px]`}>
						{t("all")}
					</Link>
				</div>
			</SitePage>
		);
	}

	const text = texts(post);
	const strong = { strong: <strong /> };

	return (
		<SitePage header={{ current: "blog" }} className="w-full">
			<article className="mx-auto max-w-[760px] px-[clamp(16px,4vw,28px)] pt-[clamp(40px,7vw,72px)] pb-[100px]">
				<Rise>
					<Link to="/blog" className="text-[14.5px] text-muted-foreground hover:text-ink">
						{t("back")}
					</Link>
				</Rise>
				<Rise delay={60} className="mt-9 flex flex-wrap items-center gap-3.5 text-[14px] text-muted-foreground">
					<span className="rounded-full bg-tint px-3 py-[5px] font-semibold text-primary-text">{text.category}</span>
					<span>{text.date}</span>
					<span>{text.readTime}</span>
				</Rise>
				<Rise delay={120}>
					<h1 className="mt-[22px] mb-0 font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance">
						{text.heading}
					</h1>
					<p className="mt-[18px] mb-0 text-[20px] leading-normal text-muted-foreground">{text.standfirst}</p>
				</Rise>
				<div className="my-11 h-px bg-border" />

				<Rise delay={180}>
					<h2 className={`${h2} mt-0 mb-[18px]`}>{t("guide.whyTitle")}</h2>
					<p className={paragraph}>
						<Trans t={t} i18nKey="guide.why1" components={strong} />
					</p>
					<p className={paragraph}>
						<Trans t={t} i18nKey="guide.why2" components={strong} />
					</p>

					<h2 className={`${h2} mt-14 mb-2.5`}>{t("guide.howTitle")}</h2>
					<p className="mt-0 mb-8 text-[18px] leading-[1.75] text-body2">{t("guide.howLead")}</p>
				</Rise>

				<div className="flex flex-col gap-10">
					{STEPS.map((step, i) => (
						<Reveal key={i} className="grid grid-cols-[44px_minmax(0,1fr)] gap-[18px]">
							<div className="grid size-9 place-items-center rounded-full bg-primary font-mono text-[13px] font-medium text-white">
								{i + 1}
							</div>
							<div>
								<p className="mt-1.5 mb-0 text-[17px] leading-[1.65] text-pretty text-body2">{t(`guide.steps.${step}`)}</p>
								{i < SCREENSHOTS && (
									<img
										src={`/blog-posts/images/${post.slug}/step-${i + 1}.png`}
										alt={t("guide.stepAlt", { number: i + 1 })}
										loading="lazy"
										className="mt-[18px] block w-full rounded-2xl border border-border"
									/>
								)}
							</div>
						</Reveal>
					))}
				</div>

				<div className="mt-10 flex gap-3.5 rounded-[18px] border border-warn-border bg-warn-bg px-[22px] py-5">
					<span className="mt-[9px] size-2 flex-none rounded-full bg-[#B7791F]" />
					<p className="m-0 text-[16.5px] leading-[1.6] text-warn-fg">
						<Trans t={t} i18nKey="guide.important" components={strong} />
					</p>
				</div>

				<Reveal className="mt-16 rounded-[28px] bg-primary p-[clamp(24px,5vw,40px)] text-white">
					<div className="text-[13px] font-semibold tracking-[0.06em] text-on-primary-muted uppercase">{t("guide.ctaEyebrow")}</div>
					<h3 className="mt-3 mb-0 font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance">
						{t("guide.ctaTitle")}
					</h3>
					<div className="mt-[26px] flex flex-wrap gap-2.5">
						<Link to="/" className="rounded-full bg-white px-6 py-3.5 text-[15.5px] font-semibold text-[#0A3B2C]">
							{tc("page.searchCompanies")}
						</Link>
						{!signedIn && (
							<Link to="/signup" className="rounded-full border-[1.5px] border-[#5FA488] px-6 py-3.5 text-[15.5px] font-semibold text-white">
								{tc("page.createAccount")}
							</Link>
						)}
					</div>
				</Reveal>
			</article>
		</SitePage>
	);
});

export default BlogPost;
