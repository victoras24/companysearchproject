import i18n from "i18next";

// The sectors a search can filter on: the NACE Rev. 2.1 sections CYSTAT lists companies in, by
// letter, with a short name. The database groups each company's activity into its section
// (backend tools/registry-import/migrations/008); this module only names them. U (households as
// employers) and V (extraterritorial organisations) list no companies, so they are left out.
// `name` is the English one; views show `sectorName`. Groups made from sectors are named in the page's language and found by either.
export const SECTORS = [
	{ letter: "A", name: "Agriculture, forestry and fishing" },
	{ letter: "B", name: "Mining and quarrying" },
	{ letter: "C", name: "Manufacturing" },
	{ letter: "D", name: "Energy supply" },
	{ letter: "E", name: "Water and waste" },
	{ letter: "F", name: "Construction" },
	{ letter: "G", name: "Wholesale and retail trade" },
	{ letter: "H", name: "Transport and storage" },
	{ letter: "I", name: "Hotels and food" },
	{ letter: "J", name: "Publishing and media" },
	{ letter: "K", name: "IT and telecoms" },
	{ letter: "L", name: "Finance and insurance" },
	{ letter: "M", name: "Real estate" },
	{ letter: "N", name: "Professional and technical services" },
	{ letter: "O", name: "Administrative and support services" },
	{ letter: "P", name: "Public administration" },
	{ letter: "Q", name: "Education" },
	{ letter: "R", name: "Health and social work" },
	{ letter: "S", name: "Arts, sports and recreation" },
	{ letter: "T", name: "Other services" },
] as const;

export type Sector = (typeof SECTORS)[number]["letter"];

/** The short name, in the page's language, of the sector a company is in, or null when it has none the app names. */
export const sectorName = (letter: string | null | undefined): string | null => {
	const sector = SECTORS.find((s) => s.letter === letter);
	return sector ? i18n.t(`sector.${sector.letter}`) : null;
};

/**
 * The sectors, named in the page's language, whose name contains the text, in any case, or whose
 * letter is exactly it; every sector for no text.
 */
export const findSectors = (text: string): ReadonlyArray<{ letter: Sector; name: string }> => {
	const wanted = text.trim().toLocaleLowerCase();
	const named = SECTORS.map((s) => ({ letter: s.letter, name: i18n.t(`sector.${s.letter}`) }));
	if (wanted === "") return named;
	return named.filter((s) => s.letter.toLowerCase() === wanted || s.name.toLocaleLowerCase().includes(wanted));
};
