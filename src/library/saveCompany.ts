import i18n from "i18next";
import { toast } from "sonner";
import { auth } from "@/auth";
import { promptSignUp } from "@/auth/promptSignUp";
import { library, toLibraryCompany, type SavableOrganisation } from "./index";

/** The bookmark button on search results and the details page: saves or unsaves, and says so. */
export async function toggleSaved(organisation: SavableOrganisation) {
	if (auth.state.status !== "signed-in") {
		promptSignUp(i18n.t("signUpPrompt.save"));
		return;
	}

	const result = await library.toggleFavourite(toLibraryCompany(organisation));
	if (!result.ok) {
		toast.error(i18n.t("save.failed"));
	} else if (result.saved) {
		toast.success(i18n.t("save.added", { name: organisation.organisationName }));
	} else {
		toast.success(i18n.t("save.removed", { name: organisation.organisationName }));
	}
}
