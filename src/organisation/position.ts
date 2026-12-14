import i18n from "i18next";

// The registry writes every position in Greek. Views show it through this module; the registry's own
// word stays the value that is counted, filtered and keyed on.

const POSITION_KEYS = {
	Διευθυντής: "position.director",
	"Αντικαταστάτης Διευθυντής": "position.alternateDirector",
	Γραμματέας: "position.secretary",
	"Βοηθός Γραμματέας": "position.assistantSecretary",
	"Αναπληρωτής Γραμματέας": "position.deputySecretary",
	Ιδιοκτήτης: "position.owner",
	"Ομόρρυθμος Συνέταιρος": "position.generalPartner",
	"Ετερόρρυθμος Συνέταιρος": "position.limitedPartner",
	"Εξουσιοδοτημένο Πρόσωπο": "position.authorisedPerson",
} as const;

/** A position in the page's language; the registry's own word when it is one this module does not know. */
export function positionLabel(position: string | null | undefined): string {
	const word = position?.trim() ?? "";
	const key = POSITION_KEYS[word as keyof typeof POSITION_KEYS];
	return key ? i18n.t(key) : word;
}
