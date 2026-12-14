import { useTranslation } from "react-i18next";
import { formatLongDate, useLanguage } from "@/i18n";

/** A blog post as the index lists it. Its texts are in the blog namespace, under posts.<slug>; its body is a page of its own. */
export type BlogPostMeta = {
	slug: "cyprus-company-search-guide";
	date: string;
	cover: string;
};

export const POSTS: BlogPostMeta[] = [
	{
		slug: "cyprus-company-search-guide",
		date: "2025-09-15",
		cover: "/blog-posts/images/cyprus-company-search-guide/step-6.png",
	},
];

/** A post's texts in the page's language, and its date written that way. */
export function usePostTexts() {
	const { t } = useTranslation("blog");
	const language = useLanguage();
	return (post: BlogPostMeta) => ({
		title: t(`posts.${post.slug}.title`),
		heading: t(`posts.${post.slug}.heading`),
		standfirst: t(`posts.${post.slug}.standfirst`),
		excerpt: t(`posts.${post.slug}.excerpt`),
		category: t(`posts.${post.slug}.category`),
		readTime: t(`posts.${post.slug}.readTime`),
		coverAlt: t(`posts.${post.slug}.coverAlt`),
		date: formatLongDate(post.date, language),
	});
}
