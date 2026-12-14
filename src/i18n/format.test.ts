import { describe, expect, it } from "vitest";
import { formatDate, formatNumber } from "./format";

const day = new Date(Date.UTC(2026, 9, 12, 12));

describe("formatDate", () => {
	it("writes the date the way each language does", () => {
		expect(formatDate(day, "en")).toBe("12 Oct 2026");
		expect(formatDate(day, "el")).toBe("12 Οκτ 2026");
		expect(formatDate(day, "ru")).toBe("12 окт. 2026 г.");
	});

	it("takes the registry's date strings", () => {
		expect(formatDate("2026-10-12", "en")).toBe("12 Oct 2026");
	});

	it("is empty for no date or a bad one", () => {
		expect(formatDate(null, "en")).toBe("");
		expect(formatDate("not a date", "en")).toBe("");
	});
});

describe("formatNumber", () => {
	it("groups digits the way each language does", () => {
		expect(formatNumber(12345, "en")).toBe("12,345");
		expect(formatNumber(12345, "el")).toBe("12.345");
		expect(formatNumber(12345, "ru")).toBe("12 345");
	});
});
