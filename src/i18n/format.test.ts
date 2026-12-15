import { describe, expect, it } from "vitest";
import { formatDate, formatLongDate, formatMoney, formatNumber } from "./format";

const day = new Date(Date.UTC(2026, 9, 12, 12));

describe("formatDate", () => {
	it("writes the date the way each language does", () => {
		expect(formatDate(day, "en")).toBe("12 Oct 2026");
		expect(formatDate(day, "el")).toBe("12 Οκτ 2026");
		expect(formatDate(day, "ru")).toBe("12 окт. 2026 г.");
		expect(formatDate(day, "de")).toBe("12. Okt. 2026");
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

describe("formatLongDate", () => {
	it("writes the month in full, the way each language does", () => {
		expect(formatLongDate(day, "en")).toBe("12 October 2026");
		expect(formatLongDate(day, "el")).toBe("12 Οκτωβρίου 2026");
		expect(formatLongDate(day, "ru")).toBe("12 октября 2026 г.");
		expect(formatLongDate(day, "de")).toBe("12. Oktober 2026");
	});

	it("is empty for no date or a bad one", () => {
		expect(formatLongDate(undefined, "en")).toBe("");
		expect(formatLongDate("not a date", "el")).toBe("");
	});
});

describe("formatMoney", () => {
	it("writes an amount in a currency the way each language does", () => {
		expect(formatMoney(39.99, "EUR", "en")).toBe("€39.99");
		expect(formatMoney(39.99, "eur", "el")).toBe("39,99\u00a0€");
		expect(formatMoney(39.99, "EUR", "ru")).toBe("39,99\u00a0€");
		expect(formatMoney(39.99, "EUR", "de")).toBe("39,99\u00a0€");
	});
});
