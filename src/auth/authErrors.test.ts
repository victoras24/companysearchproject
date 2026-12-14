import { AuthApiError, AuthRetryableFetchError, AuthWeakPasswordError } from "@supabase/auth-js";
import { describe, expect, it } from "vitest";
import { inLanguage } from "@/i18n/testing";
import { authErrorText, languageToRemember } from "./authErrors";

const wrongPassword = new AuthApiError("Invalid login credentials", 400, "invalid_credentials");

describe("an auth error as the user reads it", () => {
	it("is worded from the provider's code in English", () => {
		expect(authErrorText(wrongPassword)).toBe("The email or password is incorrect.");
		expect(authErrorText(new AuthApiError("User already registered", 422, "user_already_exists"))).toBe(
			"An account with this email already exists. Log in instead."
		);
		expect(authErrorText(new AuthWeakPasswordError("Password is too weak", 422, ["length"]))).toBe(
			"This password is too weak. Choose a longer one, with letters and numbers."
		);
		expect(authErrorText(new AuthApiError("Rate limit", 429, "over_email_send_rate_limit"))).toBe(
			"Too many attempts. Please wait a few minutes and try again."
		);
	});

	it("is worded in the page's language", async () => {
		await inLanguage("el");
		expect(authErrorText(wrongPassword)).toBe("Το email ή ο κωδικός πρόσβασης δεν είναι σωστός.");
		await inLanguage("ru");
		expect(authErrorText(wrongPassword)).toBe("Неверный email или пароль.");
	});

	it("says the connection failed when the provider could not be reached", async () => {
		await inLanguage("ru");
		expect(authErrorText(new AuthRetryableFetchError("Failed to fetch", 0))).toBe(
			"Не удалось подключиться. Проверьте соединение и попробуйте ещё раз."
		);
	});

	it("is a general failure for a code it does not know, or anything else", async () => {
		await inLanguage("el");
		expect(authErrorText(new AuthApiError("Hook timed out", 500, "hook_timeout"))).toBe(
			"Κάτι πήγε στραβά. Δοκιμάστε ξανά."
		);
		expect(authErrorText(new Error("boom"))).toBe("Κάτι πήγε στραβά. Δοκιμάστε ξανά.");
	});
});

describe("the language kept with the user", () => {
	it("is the page's when the user has none or another", () => {
		expect(languageToRemember({}, "el")).toBe("el");
		expect(languageToRemember({ locale: "en" }, "ru")).toBe("ru");
		expect(languageToRemember(undefined, "en")).toBe("en");
	});

	it("is left alone when it is already the page's", () => {
		expect(languageToRemember({ locale: "el" }, "el")).toBeNull();
	});
});
