import i18n from "i18next";
// What the Search screen says about what it found.

import type { IOfficials } from "@/gEntities";
import { sectorName } from "@/organisation/sector";
import type { EntityType, SectorFilter, StatusFilter } from "@/pages/Search/SearchSession";

// The status filters by the key of their texts.
const STATUS_KEY = {
	registered: "registered",
	"at-risk": "atRisk",
	"in-liquidation": "inLiquidation",
	dissolved: "dissolved",
	unknown: "unknown",
} as const;

const statusKey = (statusFilter: StatusFilter) => (statusFilter === "all" ? "all" : (STATUS_KEY[statusFilter as keyof typeof STATUS_KEY] ?? "all"));

/** "4 registered companies · page 1 of 2": how many match, under which status, and where in them. */
export function countLine({
	total,
	statusFilter,
	page,
	pageSize,
	paged,
}: {
	total: number;
	statusFilter: StatusFilter;
	page: number;
	pageSize: number;
	paged: boolean;
}): string {
	const found = i18n.t(`app:search.count.${statusKey(statusFilter)}`, { count: total });
	return paged ? i18n.t("app:search.paged", { found, page, pages: Math.ceil(total / pageSize) }) : found;
}

/** What follows the count line when a sector is applied: whose list the companies come from. */
export function sectorNote(sectorFilter: SectorFilter): string | null {
	const name = sectorFilter === "all" ? null : sectorName(sectorFilter);
	return name ? i18n.t("app:search.sectorNote", { sector: name }) : null;
}

export function noResultsText({
	entityType,
	statusFilter,
	query,
}: {
	entityType: EntityType;
	statusFilter: StatusFilter;
	query: string;
}): string {
	if (entityType === "official") return i18n.t("app:search.noOfficials", { query });
	const key = statusKey(statusFilter);
	if (key !== "all") return i18n.t(`app:search.none.${key}`, { query });
	return i18n.t("app:search.noResults", { query });
}

export type OfficialFound = { name: string; position: string; company: string };

/** The names among the appointments found, each once, with the appointment it was first found by. */
export function officialsFound(appointments: IOfficials[]): OfficialFound[] {
	const found = new Map<string, OfficialFound>();
	for (const appointment of appointments) {
		const name = appointment.personOrOrganisationName?.trim();
		if (!name || found.has(name)) continue;
		found.set(name, { name, position: appointment.officialPosition, company: appointment.organisationName });
	}
	return [...found.values()];
}
