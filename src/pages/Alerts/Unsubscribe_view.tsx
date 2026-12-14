import React, { useCallback, useEffect, useState } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { BellOff, Info, Loader2, RotateCw } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { auth } from "@/auth";
import { SitePage } from "@/site/SitePage";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { turnAlertEmailsOff } from "@/tracking/alertsApi";

type Outcome = "working" | "off" | "invalid" | "error";

/** Where an alert's unsubscribe link lands: it turns the alert emails off and says so. */
const Unsubscribe: React.FC = () => {
	const { t } = useTranslation("alerts");
	const { t: tc } = useTranslation();
	const token = useSearchParams()[0].get("token");
	const links = {
		tracking: <NavLink to="/app/tracking" className="underline" />,
		account: <NavLink to="/app/account" className="underline" />,
	};
	const [outcome, setOutcome] = useState<Outcome>("working");

	const unsubscribe = useCallback(async () => {
		setOutcome("working");
		try {
			const result = await turnAlertEmailsOff(token);
			setOutcome(result);
			// The switch in the account settings of whoever is signed in here follows.
			if (result === "off") void auth.reloadProfile();
		} catch {
			setOutcome("error");
		}
	}, [token]);

	useEffect(() => {
		void unsubscribe();
	}, [unsubscribe]);

	return (
		<SitePage header={{ only: { to: "/", label: tc("page.continueSearching") } }}>
		<div className="mx-auto max-w-2xl space-y-6">
			<h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
				<BellOff className="h-7 w-7" /> {t("title")}
			</h1>

			{outcome === "working" && (
				<p className="text-muted-foreground flex items-center gap-2">
					<Loader2 className="h-4 w-4 animate-spin" /> {t("working")}
				</p>
			)}

			{outcome === "off" && (
				<div className="space-y-2">
					<p className="text-lg">{t("off")}</p>
					<p className="text-muted-foreground">
						<Trans t={t} i18nKey="offText" components={links} />
					</p>
				</div>
			)}

			{outcome === "invalid" && (
				<Alert>
					<Info className="h-4 w-4" />
					<AlertDescription>
						<span>
							<Trans t={t} i18nKey="invalid" components={links} />
						</span>
					</AlertDescription>
				</Alert>
			)}

			{outcome === "error" && (
				<div className="space-y-4">
					<Alert variant="destructive">
						<Info className="h-4 w-4" />
						<AlertDescription>
							{t("error")}
						</AlertDescription>
					</Alert>
					<Button variant="outline" onClick={unsubscribe}>
						<RotateCw className="mr-2 h-4 w-4" />
						{tc("page.tryAgain")}
					</Button>
				</div>
			)}
		</div>
		</SitePage>
	);
};

export default Unsubscribe;
