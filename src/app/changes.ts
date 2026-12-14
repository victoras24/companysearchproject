import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { auth } from "@/auth";
import { seenChanges, tracking, type TrackedOrganisation } from "@/tracking";
import { flash } from "./actions";

/**
 * The latest change of each tracked company that is being checked, newest first. Read it inside
 * an observer.
 */
export function recentChanges(): Array<TrackedOrganisation & { latestChange: NonNullable<TrackedOrganisation["latestChange"]> }> {
	return tracking.activeOrganisations
		.filter((o): o is TrackedOrganisation & { latestChange: NonNullable<TrackedOrganisation["latestChange"]> } => o.latestChange !== null)
		.sort((a, b) => b.latestChange.detectedAt.localeCompare(a.latestChange.detectedAt));
}

/** How many of them the user has not looked at yet. Read it inside an observer. */
export const newChangeCount = () => recentChanges().filter((o) => seenChanges.isNew(o.latestChange)).length;

/** The alert-emails switch, for the screens that show it. Use it inside an observer. */
export function useAlertEmails() {
	const { t } = useTranslation("app");
	const [saving, setSaving] = useState(false);
	const on = auth.state.status === "signed-in" && auth.state.profile.alertEmails;

	const set = async (alertEmails: boolean) => {
		setSaving(true);
		const result = await auth.updateProfile({ alertEmails });
		setSaving(false);

		if (!result.ok) toast.error(t("actions.alertsFailed"));
		else flash(alertEmails ? t("actions.alertsOn") : t("actions.alertsOff"));
	};

	return { on, saving, set };
}
