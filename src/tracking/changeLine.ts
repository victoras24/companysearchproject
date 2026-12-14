import i18n from "i18next";
import type common from "@/i18n/locales/en/common.json";
import { positionLabel } from "@/organisation/position";

// A change's line is written in English by the backend's tracking check (changes.py), which the
// alert emails read the same way (alerts.describe). Here it is worded in the page's language. What
// the registry writes (statuses, services, forms), names and addresses stay as they are; a position
// is named in the page's language. A line that does not read as expected is shown as it is.

const DATE = String.raw`(\d\d/\d\d/\d{4})`;

type Words = Record<string, string | undefined>;
type Key = keyof typeof common.tracking.line;
type Reading = [pattern: RegExp, words: (...found: string[]) => [key: Key, values: Words]];

const none = (value: string) => (value === "none" ? i18n.t("tracking.line.none") : value);

const READINGS: Record<string, Reading[]> = {
	name: [[/^Name changed from (.*) to (.*)$/, (was, now) => ["name", { was, now }]]],
	status: [[/^Status changed from (.*) to (.*)$/, (was, now) => ["status", { was, now }]]],
	address: [
		[/^Registered address changed from (.*) to (.*)$/, (was, now) => ["address", { was: none(was), now: none(now) }]],
	],
	official: [
		[
			/^(.*) (added|removed) as (.*)$/,
			(name, how, position) => [how === "added" ? "officialAdded" : "officialRemoved", { name, position: positionLabel(position) }],
		],
	],
	pending_service: [
		[
			new RegExp(String.raw`^(.*?)(?: lodged on ${DATE})? is no longer pending \(application (.*)\)$`),
			(service, date, application) => [date ? "serviceClearedOn" : "serviceCleared", { service, date, application }],
		],
		[
			new RegExp(String.raw`^(.*?)(?: lodged on ${DATE})? \(application (.*)\)$`),
			(service, date, application) => [date ? "serviceOn" : "service", { service, date, application }],
		],
	],
	filing: [
		[new RegExp(`^Accounts for the year ending ${DATE} filed$`), (date) => ["accounts", { date }]],
		[new RegExp(`^Annual return \\(HE32\\) made up to ${DATE} filed$`), (date) => ["annualReturnTo", { date }]],
		[/^Annual return \(HE32\) filed$/, () => ["annualReturn", {}]],
		[new RegExp(`^(.*) made up to ${DATE} filed$`), (form, date) => ["formTo", { form, date }]],
		[/^(.*) filed$/, (form) => ["form", { form }]],
	],
};

/** A change's line in the page's language. */
export function changeLine(change: { kind: string; detail: string }): string {
	for (const [pattern, words] of READINGS[change.kind] ?? []) {
		const found = pattern.exec(change.detail);
		if (!found) continue;
		const [key, values] = words(...found.slice(1));
		return i18n.t(`tracking.line.${key}`, values);
	}
	return change.detail;
}
