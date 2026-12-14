import { toast } from "sonner";
import i18n from "i18next";
import { go } from "@/lib/navigation";

/** Tells a signed-out user what a free account would let them do, with the way to make one. */
export function promptSignUp(message: string) {
	toast(message, {
		action: { label: i18n.t("signUpPrompt.action"), onClick: () => go("/signup") },
	});
}
