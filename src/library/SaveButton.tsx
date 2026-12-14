import { observer } from "mobx-react";
import { Bookmark } from "lucide-react";
import { useTranslation } from "react-i18next";
import { actionPill } from "@/site/ui";
import { library, type SavableOrganisation } from "./index";
import { toggleSaved } from "./saveCompany";

type Props = {
	organisation: SavableOrganisation;
	/** For a search result: smaller, and an icon alone on a phone. */
	compact?: boolean;
};

/** Saves an organisation to the favourites, or takes it out. */
export const SaveButton = observer(({ organisation, compact = false }: Props) => {
	const { t } = useTranslation();
	const saved = library.isSaved(organisation);
	const label = saved ? t("save.remove") : t("save.saveCompany");

	return (
		<button
			type="button"
			title={label}
			aria-label={compact ? label : undefined}
			disabled={library.isBusy(organisation)}
			onClick={(event) => {
				// In a search result the button sits inside the row that opens the organisation.
				event.preventDefault();
				event.stopPropagation();
				toggleSaved(organisation);
			}}
			className={actionPill({ compact, on: saved })}
		>
			<Bookmark className="size-4" fill={saved ? "currentColor" : "none"} />
			<span className={compact ? "hidden md:inline" : undefined}>{saved ? t("save.saved") : t("save.save")}</span>
		</button>
	);
});
