import { isAxiosError } from "axios";
import i18n from "i18next";
import type common from "@/i18n/locales/en/common.json";

type Code = keyof typeof common.refusal;

/**
 * What the backend said when it refused a request, in the page's language: it sends a code with
 * its English words, and a code this page knows is worded here. A code it doesn't know keeps the
 * backend's words; a bare text (an older backend) is taken as it is. Null when nothing was said.
 */
export function refusalOf(error: unknown): string | null {
	const said: unknown = isAxiosError(error) ? error.response?.data : null;
	if (typeof said === "string") return said || null;
	if (!said || typeof said !== "object") return null;

	const { code, message } = said as { code?: unknown; message?: unknown };
	if (typeof code === "string" && i18n.exists(`refusal.${code}`)) return i18n.t(`refusal.${code as Code}`);
	return typeof message === "string" && message ? message : null;
}

/**
 * What to tell the user about a failure: the words of an error made to be shown (a refusal, as
 * the API modules throw), else `otherwise`. A failed request's own words ("Request failed with
 * status code 500") are for developers, and English, so never shown.
 */
export function messageOf(error: unknown, otherwise: () => string): string {
	return error instanceof Error && !isAxiosError(error) && error.message ? error.message : otherwise();
}
