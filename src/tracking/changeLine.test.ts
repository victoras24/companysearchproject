import { describe, expect, it } from "vitest";
import { inLanguage } from "@/i18n/testing";
import { changeLine } from "./changeLine";

// The lines are the tracking check's (tools/tracking-check/changes.py in the backend), in English.

const lines = [
	{ kind: "name", detail: "Name changed from BLUEWORTH LTD to BLUEWORTH HOLDINGS LTD" },
	{ kind: "status", detail: "Status changed from Active to Dissolved" },
	{ kind: "address", detail: "Registered address changed from none to 1 Main St, Nicosia" },
	{ kind: "official", detail: "MARIA GEORGIOU added as Director" },
	{ kind: "official", detail: "ANDREAS PAPAS removed as Secretary" },
	{ kind: "pending_service", detail: "Change of directors lodged on 03/10/2026 (application 12345)" },
	{ kind: "pending_service", detail: "Change of name (application 777)" },
	{ kind: "pending_service", detail: "Change of directors lodged on 03/10/2026 is no longer pending (application 12345)" },
	{ kind: "pending_service", detail: "Change of name is no longer pending (application 777)" },
	{ kind: "filing", detail: "Accounts for the year ending 31/12/2024 filed" },
	{ kind: "filing", detail: "Annual return (HE32) made up to 03/10/2026 filed" },
	{ kind: "filing", detail: "HE12 (Change of address) filed" },
] as const;

describe("changeLine", () => {
	it("is the check's own line in English", () => {
		for (const line of lines) expect(changeLine(line)).toBe(line.detail);
	});

	it("words each kind of line in Greek, keeping the registry's words, names and dates", async () => {
		await inLanguage("el");
		expect(lines.map(changeLine)).toEqual([
			"Η επωνυμία άλλαξε από BLUEWORTH LTD σε BLUEWORTH HOLDINGS LTD",
			"Η κατάσταση άλλαξε από Active σε Dissolved",
			"Η έδρα άλλαξε από καμία σε 1 Main St, Nicosia",
			"Διορισμός: MARIA GEORGIOU, Διευθυντής",
			"Αποχώρηση: ANDREAS PAPAS, Γραμματέας",
			"Change of directors, κατατέθηκε στις 03/10/2026 (αίτηση 12345)",
			"Change of name (αίτηση 777)",
			"Change of directors, κατατέθηκε στις 03/10/2026, δεν εκκρεμεί πλέον (αίτηση 12345)",
			"Change of name, δεν εκκρεμεί πλέον (αίτηση 777)",
			"Κατατέθηκαν λογαριασμοί για το έτος που έληξε στις 31/12/2024",
			"Κατατέθηκε ετήσια έκθεση (HE32) με ημερομηνία 03/10/2026",
			"Κατατέθηκε HE12 (Change of address)",
		]);
	});

	it("words each kind of line in Russian", async () => {
		await inLanguage("ru");
		expect(lines.map(changeLine)).toEqual([
			"Название изменилось: BLUEWORTH LTD → BLUEWORTH HOLDINGS LTD",
			"Статус изменился: Active → Dissolved",
			"Юридический адрес изменился: нет → 1 Main St, Nicosia",
			"Назначение: MARIA GEORGIOU, Директор",
			"Выход из состава: ANDREAS PAPAS, Секретарь",
			"Change of directors, подано 03/10/2026 (заявка 12345)",
			"Change of name (заявка 777)",
			"Change of directors, подано 03/10/2026, больше не на рассмотрении (заявка 12345)",
			"Change of name, больше не на рассмотрении (заявка 777)",
			"Подана отчётность за год, закончившийся 31/12/2024",
			"Подан годовой отчёт (HE32) по состоянию на 03/10/2026",
			"Подан документ HE12 (Change of address)",
		]);
	});

	it("shows a line it cannot read, or a position it does not know, as it is", async () => {
		await inLanguage("ru");
		expect(changeLine({ kind: "filing", detail: "Something else entirely" })).toBe("Something else entirely");
		expect(changeLine({ kind: "official", detail: "X added as Liquidator" })).toBe("Назначение: X, Liquidator");
	});
});
