import { isAuthError, isAuthRetryableFetchError } from "@supabase/auth-js";
import i18n from "i18next";
import type common from "@/i18n/locales/en/common.json";

// What Supabase Auth says when it refuses is English; the user reads it in the page's language,
// worded from the error's code. Only the Supabase provider uses this.

type Text = keyof typeof common.authError;

const BY_CODE: Record<string, Text> = {
	invalid_credentials: "wrongCredentials",
	email_not_confirmed: "notConfirmed",
	user_already_exists: "alreadyExists",
	email_exists: "alreadyExists",
	weak_password: "weakPassword",
	same_password: "samePassword",
	email_address_invalid: "badEmail",
	over_request_rate_limit: "tooMany",
	over_email_send_rate_limit: "tooMany",
	signup_disabled: "signUpClosed",
	email_provider_disabled: "signUpClosed",
	provider_disabled: "signUpClosed",
	user_banned: "banned",
	session_not_found: "sessionEnded",
	session_expired: "sessionEnded",
	reauthentication_needed: "sessionEnded",
	otp_expired: "linkExpired",
	flow_state_expired: "linkExpired",
};

/** An error from Supabase Auth, as the page tells the user. */
export function authErrorText(error: unknown): string {
	if (isAuthRetryableFetchError(error)) return i18n.t("authError.network");
	const text = isAuthError(error) && error.code ? BY_CODE[error.code] : undefined;
	return i18n.t(`authError.${text ?? "unknown"}`);
}

/**
 * The language to keep with a signed-in user, for the emails they are sent (Supabase's, and the
 * tracking alerts): the page's, when it is not the one kept already. Null when it is.
 */
export function languageToRemember(metadata: { locale?: unknown } | undefined, language: string): string | null {
	return metadata?.locale === language ? null : language;
}
