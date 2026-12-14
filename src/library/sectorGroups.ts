import i18n from "i18next";
import { SECTORS, sectorName, type Sector } from "@/organisation/sector";
import { companyId, type LibraryCompany, type LibraryGroup, type SectorGroupsResult } from "./Library";

/** A group the saved companies of one sector could go into: a new one, or the user's own of that name. */
export type SectorProposal = {
	letter: Sector;
	name: string;
	/** The saved companies in this sector. */
	companies: LibraryCompany[];
	/** The group whose name is the sector's, in any case and spacing; null when there is none. */
	existingGroupId: string | null;
	/** The companies that group does not have yet: all of them for a new group. */
	toAdd: LibraryCompany[];
};

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Whether a group's name is the sector's, in English or the page's language, in any case and spacing. */
const namedAfter = (sector: (typeof SECTORS)[number], groupName: string) =>
	sameName(sector.name, groupName) || sameName(sectorName(sector.letter) ?? sector.name, groupName);

/** The sector a group is named after, in any case and spacing, or null. */
export const sectorOfGroup = (groupName: string): Sector | null => SECTORS.find((s) => namedAfter(s, groupName))?.letter ?? null;

const countGroups = (count: number) => i18n.t("app:groups.sort.groupCount", { count });

/** What the button that goes ahead says, for so many new groups and so many existing ones. */
export function confirmLabel(creating: number, updating: number): string {
	if (creating > 0 && updating > 0) return i18n.t("app:groups.sort.confirmBoth", { created: creating, updated: updating });
	if (updating > 0) return i18n.t("app:groups.sort.confirmUpdate", { count: updating });
	return creating > 0 ? i18n.t("app:groups.sort.confirmCreate", { count: creating }) : i18n.t("app:groups.sort.confirmNone");
}

/** What the toast says once the groups are made, or null when nothing was. */
export function appliedMessage({ created, updated }: SectorGroupsResult): string | null {
	const updatedText = updated.length === 1 ? updated[0].name : countGroups(updated.length);
	if (created.length > 0 && updated.length > 0)
		return i18n.t("app:groups.sort.appliedBoth", { created: countGroups(created.length), updated: updatedText });
	if (created.length > 0) return i18n.t("app:groups.sort.appliedCreated", { created: countGroups(created.length) });
	return updated.length > 0 ? i18n.t("app:groups.sort.appliedUpdated", { updated: updatedText }) : null;
}

/**
 * One group per sector the saved companies are in, the sectors with most companies first and
 * then in sector order. A sector whose group already has every company is left out, as there is
 * nothing to do for it. Companies with no sector the app names come back apart.
 */
export function proposeSectorGroups(
	favourites: LibraryCompany[],
	groups: LibraryGroup[]
): { proposals: SectorProposal[]; unsectored: LibraryCompany[] } {
	const unsectored: LibraryCompany[] = [];
	const bySector = new Map<Sector, LibraryCompany[]>();

	for (const company of favourites) {
		const sector = SECTORS.find((s) => s.letter === company.sector);
		if (!sector) unsectored.push(company);
		else bySector.set(sector.letter, [...(bySector.get(sector.letter) ?? []), company]);
	}

	// A new group is named in the page's language.
	const proposals = SECTORS.flatMap((sector): SectorProposal[] => {
		const { letter } = sector;
		const name = sectorName(letter) ?? sector.name;
		const companies = bySector.get(letter);
		if (!companies) return [];

		const existing = groups.find((g) => namedAfter(sector, g.name));
		const inGroup = new Set(existing?.companies.map(companyId));
		const toAdd = companies.filter((c) => !inGroup.has(companyId(c)));
		if (existing && toAdd.length === 0) return [];

		return [{ letter, name, companies, existingGroupId: existing?.id ?? null, toAdd }];
	});

	// A stable sort keeps sector order between sectors with as many companies.
	proposals.sort((a, b) => b.companies.length - a.companies.length);
	return { proposals, unsectored };
}
