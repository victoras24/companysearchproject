import { describe, expect, it } from "vitest";
import { confirmLabel, appliedMessage } from "@/library/sectorGroups";
import { countLine, noResultsText, sectorNote } from "@/pages/AppSearch/searchText";
import { arrivalNote, endText, planLabel, priceText } from "@/plans/Plans";
import { changeTitle, checkedText, checkLine, dayText, shortDay, Tracking } from "@/tracking/Tracking";
import { inLanguage } from "./testing";

// The web app's texts made outside components follow the page's language.

const now = new Date("2026-10-09T15:00:00");

describe("the app in Greek", () => {
	it("counts what the search found", async () => {
		await inLanguage("el");
		expect(countLine({ total: 4, statusFilter: "registered", page: 1, pageSize: 10, paged: false })).toBe("4 εγγεγραμμένες εταιρείες");
		expect(countLine({ total: 1, statusFilter: "all", page: 1, pageSize: 10, paged: false })).toBe("1 εταιρεία");
		expect(countLine({ total: 23, statusFilter: "all", page: 2, pageSize: 10, paged: true })).toBe("23 εταιρείες · σελίδα 2 από 3");
		expect(noResultsText({ entityType: "organisation", statusFilter: "dissolved", query: "aegean" })).toBe(
			"Καμία διαλυμένη εταιρεία δεν ταιριάζει με «aegean»."
		);
		expect(sectorNote("F")).toBe("· Η ΚΥΣΤΑΤ τις καταγράφει ως ενεργές στον τομέα Κατασκευές");
	});

	it("names plans and changes, and writes days", async () => {
		await inLanguage("el");
		expect(planLabel("free")).toBe("Δωρεάν");
		expect(planLabel("pro")).toBe("Pro");
		expect(changeTitle("address")).toBe("Άλλαξε η έδρα");
		expect(shortDay("2026-10-09T12:00:00+00:00", now)).toBe("9 Οκτ");
		expect(shortDay("2025-12-16", now)).toBe("16 Δεκ 2025");
		expect(dayText("2023-12-16")).toBe("16 Δεκεμβρίου 2023");
		expect(endText("2026-11-11T00:00:00Z")).toBe("Λήγει στις 11 Νοε 2026");
	});

	it("says how the sector groups go", async () => {
		await inLanguage("el");
		expect(confirmLabel(3, 0)).toBe("Δημιουργία 3 ομάδων");
		expect(appliedMessage({ created: [{ id: "a", name: "A" }], updated: [], failed: 0 })).toBe("Δημιουργήθηκε 1 ομάδα.");
	});

	it("says what tracking allows", async () => {
		await inLanguage("el");
		const tracking = new Tracking({} as never);
		expect(tracking.untrackWarning).toBe(
			"Η θέση του παραμένει δεσμευμένη: αν παρακολουθήσετε ξανά αυτόν τον οργανισμό ή άλλον στη θέση του, χρησιμοποιείται μία αλλαγή."
		);
	});
});

describe("the app in Russian", () => {
	it("counts with the language's plural forms", async () => {
		await inLanguage("ru");
		expect(countLine({ total: 21, statusFilter: "all", page: 1, pageSize: 10, paged: false })).toBe("21 компания");
		expect(countLine({ total: 3, statusFilter: "all", page: 1, pageSize: 10, paged: false })).toBe("3 компании");
		expect(countLine({ total: 5, statusFilter: "dissolved", page: 1, pageSize: 10, paged: false })).toBe("5 ликвидированных компаний");
		expect(confirmLabel(5, 0)).toBe("Создать 5 групп");
	});

	it("writes checks, prices and arrivals", async () => {
		await inLanguage("ru");
		expect(checkedText({ checksFailing: false, firstCheckInProgress: false, lastCheckedAt: "2026-10-09T14:05:00" }, now)).toBe(
			"Проверено сегодня в 14:05"
		);
		expect(checkLine({ checksFailing: false, firstCheckInProgress: true, lastCheckedAt: null })).toBe("Идёт первая проверка");
		expect(priceText({ plan: "basic", slots: 5, swapsAMonth: 2, price: { amount: 9, currency: "eur" } })).toBe("9\u00a0€ в месяц");
		expect(arrivalNote({ kind: "changed", to: "pro" }, "pro")?.text).toBe("Теперь у вас план Pro.");
	});
});
