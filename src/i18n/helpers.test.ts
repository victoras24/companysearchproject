import { describe, expect, it } from "vitest";
import { checkNewPassword, checkSignIn } from "@/auth/credentials";
import { formatPrice } from "@/checkout/Checkout";
import { registeredAddressText, registrationDateText, statusLabel, statusLine } from "@/organisation/organisation";
import { positionLabel } from "@/organisation/position";
import { findSectors, sectorName } from "@/organisation/sector";
import { inLanguage } from "./testing";

// The texts made outside components follow the page's language.

describe("in Greek", () => {
	it("names statuses, sectors and positions", async () => {
		await inLanguage("el");
		expect(statusLabel({ statusGroup: "dissolved" })).toBe("Διαλυμένη");
		expect(sectorName("F")).toBe("Κατασκευές");
		expect(positionLabel("Διευθυντής")).toBe("Διευθυντής");
		expect(positionLabel("Κάτι άλλο")).toBe("Κάτι άλλο");
	});

	it("finds sectors by their Greek name", async () => {
		await inLanguage("el");
		expect(findSectors("κατασκευ").map((s) => s.letter)).toEqual(["F"]);
	});

	it("writes dates, prices and form messages", async () => {
		await inLanguage("el");
		expect(registrationDateText("04/03/2019")).toBe("4 Μαρτίου 2019");
		expect(formatPrice({ amount: 39.99, currency: "eur" }, 2)).toBe("79,98 €");
		expect(checkSignIn({ email: "", password: "" })).toBe("Παρακαλούμε συμπληρώστε όλα τα πεδία");
		expect(registeredAddressText(null)).toBe("Η διεύθυνση δεν είναι διαθέσιμη");
	});

	it("words the registry's status in Greek", async () => {
		await inLanguage("el");
		expect(statusLine({ statusGroup: "dissolved", statusText: "Dissolved by merger", statusDate: "02/01/2006" })).toBe(
			"Διαλύθηκε λόγω συγχώνευσης · από 2 Ιανουαρίου 2006"
		);
		expect(statusLine({ statusGroup: "registered", statusText: "Registered" })).toBeNull();
	});
});

describe("in Russian", () => {
	it("writes the status line and positions", async () => {
		await inLanguage("ru");
		expect(statusLine({ statusGroup: "dissolved", statusText: "Struck off", statusDate: "12/03/2019" })).toBe(
			"Исключена из реестра · с 12 марта 2019 г."
		);
		expect(statusLine({ statusGroup: "registered", statusText: "Registered", statusDate: "12/03/2019" })).toBeNull();
		expect(statusLine({ statusGroup: "registered", statusText: "European company (SE)" })).toBe("Европейская компания (SE)");
		expect(statusLine({ statusGroup: "dissolved", statusText: "Something new" })).toBe("Something new");
		expect(positionLabel("Γραμματέας")).toBe("Секретарь");
	});

	it("counts with the language's plural forms", async () => {
		await inLanguage("ru");
		expect(checkNewPassword("abc", "abc")).toBe("Пароль должен содержать не менее 6 символов");
	});
});

describe("in German", () => {
	it("words statuses, sectors, positions and dates", async () => {
		await inLanguage("de");
		expect(statusLabel({ statusGroup: "dissolved" })).toBe("Aufgelöst");
		expect(sectorName("F")).toBe("Baugewerbe");
		expect(findSectors("bauge").map((s) => s.letter)).toEqual(["F"]);
		expect(positionLabel("Γραμματέας")).toBe("Sekretär");
		expect(statusLine({ statusGroup: "dissolved", statusText: "Struck off", statusDate: "12/03/2019" })).toBe(
			"Gelöscht · seit 12. März 2019"
		);
		expect(formatPrice({ amount: 39.99, currency: "eur" }, 2)).toBe("79,98\u00a0€");
		expect(checkNewPassword("abc", "abc")).toBe("Das Passwort muss mindestens 6 Zeichen lang sein");
	});
});
