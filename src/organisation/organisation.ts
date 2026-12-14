import moment from "moment";
import i18n from "i18next";
import { currentLanguage, formatLongDate } from "@/i18n";

// Facts derived from an organisation's registry data. Every view that shows them uses these.
// The backend decides each organisation's status group; this module only names and shows it.

export const STATUS_GROUPS = [
	"registered",
	"at-risk",
	"in-liquidation",
	"dissolved",
	"unknown",
] as const;

export type StatusGroup = (typeof STATUS_GROUPS)[number];

export type OrganisationSummary = {
	id: number;
	organisationName: string | null;
	registrationNo: string;
	registrationDate: string | null;
	organisationStatus: string | null;
	addressSeqNo: number | null;
	organisationTypeCode: string | null;
	organisationType: string | null;
	statusGroup: StatusGroup;
	statusText: string | null;
	statusDate: string | null;
};

export type RegisteredAddress = {
	street: string | null;
	building: string | null;
	territory: string | null;
};

// What a company does, as CYSTAT classifies it (NACE Rev. 2.1). CYSTAT lists only the companies it
// counts as economically active, so most organisations have none.
export type OrganisationActivity = {
	code: string;
	description: string | null;
};

const STATUS_KEYS = {
	registered: "status.registered",
	"at-risk": "status.atRisk",
	"in-liquidation": "status.inLiquidation",
	dissolved: "status.dissolved",
	unknown: "status.unknown",
} as const satisfies Record<StatusGroup, string>;

export function detailsPath(o: {
	organisationTypeCode?: string | null;
	registrationNo?: string | null;
}): string | null {
	const typeCode = o.organisationTypeCode?.trim().toUpperCase();
	const registrationNo = o.registrationNo?.trim();
	if (!typeCode || !registrationNo) return null;
	return `/cyprus-company-search/${typeCode}/${encodeURIComponent(registrationNo)}`;
}

/** A company's name without the "Ltd" or "Limited" it ends in. */
export function shortName(name: string | null | undefined): string {
	return (name ?? "").trim().replace(/\s+(ltd\.?|limited)$/i, "");
}

// Anything else, such as a saved favourite from before status groups, is unknown.
export function statusGroupOf(o: { statusGroup?: string | null }): StatusGroup {
	return STATUS_GROUPS.find((group) => group === o.statusGroup) ?? "unknown";
}

export function statusLabel(o: { statusGroup?: string | null }): string {
	return i18n.t(STATUS_KEYS[statusGroupOf(o)]);
}

// "Struck off · since 12 March 2019"; the registry's status text stays as it is. A registered organisation's status date is its
// registration date again, so it is left out; a line that would only repeat the badge is none.
export function statusLine(o: {
	statusGroup?: string | null;
	statusText?: string | null;
	statusDate?: string | null;
}): string | null {
	if (!o.statusText) return null;
	const since = statusGroupOf(o) === "registered" ? null : dateText(o.statusDate);
	if (since) return i18n.t("organisation.since", { status: o.statusText, date: since });
	return o.statusText === statusLabel(o) ? null : o.statusText;
}

export function registrationDateText(raw: string | null | undefined): string {
	return dateText(raw) ?? i18n.t("organisation.notAvailable");
}

function dateText(raw: string | null | undefined): string | null {
	const date = raw ? moment.utc(raw, "DD/MM/YYYY", true) : null;
	return date?.isValid() ? formatLongDate(date.toDate(), currentLanguage()) : null;
}

export function registeredAddressText(
	a: RegisteredAddress | null | undefined
): string {
	const parts = [a?.street, a?.building, a?.territory].filter(Boolean);
	return parts.length > 0 ? parts.join(" ") : i18n.t("organisation.noAddress");
}

// "Other monetary intermediation · NACE 64.19", or null when CYSTAT lists no activity.
export function activityText(a: OrganisationActivity | null | undefined): string | null {
	if (!a) return null;
	return a.description ? `${a.description} · NACE ${a.code}` : `NACE ${a.code}`;
}
