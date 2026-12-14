import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { messageOf } from "./refusal";

describe("messageOf", () => {
	const otherwise = () => "Something went wrong.";

	it("is the words of an error made to be shown, as a refusal", () => {
		expect(messageOf(new Error("Your plan is not ending."), otherwise)).toBe("Your plan is not ending.");
	});

	it("is the general failure for a request that failed, whose words are for developers", () => {
		expect(messageOf(new AxiosError("Request failed with status code 500"), otherwise)).toBe("Something went wrong.");
	});

	it("is the general failure for anything else", () => {
		expect(messageOf(new Error(""), otherwise)).toBe("Something went wrong.");
		expect(messageOf("boom", otherwise)).toBe("Something went wrong.");
	});
});
