import { NavLink } from "react-router-dom";
import { observer } from "mobx-react";
import { Trans, useTranslation } from "react-i18next";
import { Info, Loader2, Radar, RotateCw } from "lucide-react";
import { auth } from "@/auth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { changeLine } from "./changeLine";
import { checkLine, dayText, tracking } from "./index";
import type { ChangeKind, TrackableOrganisation, TrackedDetails } from "./Tracking";
import { TrackButton } from "./TrackButton";

const KINDS: readonly ChangeKind[] = ["filing", "pending_service", "status", "official", "address", "name"];

/**
 * The tracking part of an organisation's page: for a user tracking it, its changes, pending
 * services and filings; for anyone else, what tracking it would give them.
 */
export const TrackedPanel = observer(({ organisation }: { organisation: TrackableOrganisation }) => {
	const { t } = useTranslation("company");
	const signedOut = auth.state.status === "signed-out";
	const availability = tracking.availability(organisation);
	const refusal = signedOut ? null : tracking.refusal(organisation);
	const view = tracking.details;

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<Radar className="h-5 w-5" /> {t("trackedPanel.title")}
				</CardTitle>
				<CardDescription>
					{t("trackedPanel.lead")}
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-6">
				{availability === "tracked" ? (
					<>
						{tracking.pausedOrganisations.some(
							(o) =>
								o.organisationTypeCode === organisation.organisationTypeCode?.trim().toUpperCase() &&
								o.registrationNo === organisation.registrationNo?.trim()
						) && (
							<Alert>
								<Info className="h-4 w-4" />
								<AlertDescription>
									<span>
										<Trans
											t={t}
											i18nKey="trackedPanel.paused"
											components={{ tracking: <NavLink to="/app/tracking" className="underline" /> }}
										/>
									</span>
								</AlertDescription>
							</Alert>
						)}
						{view.status === "loading" && <Skeleton className="h-32 w-full rounded-lg" />}
						{view.status === "error" && (
							<div className="space-y-4">
								<Alert variant="destructive">
									<Info className="h-4 w-4" />
									<AlertDescription>{t("trackedPanel.failed")}</AlertDescription>
								</Alert>
								<Button variant="outline" onClick={() => tracking.open(organisation)}>
									<RotateCw className="mr-2 h-4 w-4" />
									{t("trackedPanel.retry")}
								</Button>
							</div>
						)}
						{view.status === "loaded" && <Details details={view.details} />}
					</>
				) : (
					<div className="space-y-4">
						<p className="text-muted-foreground">
							{refusal ? (
								<>
									{refusal}{" "}
									<Trans
										t={t}
										i18nKey="trackedPanel.seeMore"
										components={{
											tracking: <NavLink to="/app/tracking" className="underline" />,
											plans: <NavLink to="/app/plans" className="underline" />,
										}}
									/>
								</>
							) : signedOut ? (
								t("trackedPanel.signedOut")
							) : (
								t("trackedPanel.pitch")
							)}
						</p>
						{!refusal && <TrackButton organisation={organisation} />}
					</div>
				)}
			</CardContent>
		</Card>
	);
});

function Details({ details }: { details: TrackedDetails }) {
	const { t } = useTranslation("company");
	const check = checkLine(details);

	if (details.firstCheckInProgress) {
		return (
			<p className="text-muted-foreground flex items-center gap-2">
				{!details.checksFailing && <Loader2 className="h-4 w-4 animate-spin" />}
				{check}
			</p>
		);
	}

	// The registry lists filings oldest first.
	const filings = [...details.filings].reverse();

	return (
		<>
			{check && (
				<Alert>
					<Info className="h-4 w-4" />
					<AlertDescription>{t("trackedPanel.registryUnread", { check })}</AlertDescription>
				</Alert>
			)}

			<div className="space-y-2">
				<h3 className="text-sm font-medium text-muted-foreground">{t("trackedPanel.fileUpdated")}</h3>
				<p>{dayText(details.fileLastUpdated) ?? t("trackedPanel.notShown")}</p>
			</div>

			<Separator />

			<div className="space-y-2">
				<h3 className="text-sm font-medium text-muted-foreground">{t("trackedPanel.changes")}</h3>
				{details.changes.length === 0 ? (
					<p className="text-muted-foreground">{t("trackedPanel.noChanges")}</p>
				) : (
					<ul className="space-y-3">
						{details.changes.map((change, index) => (
							<li key={index} className="flex items-start justify-between gap-4">
								<div className="space-y-1">
									<Badge variant="outline">{KINDS.includes(change.kind) ? t(`trackedPanel.kind.${change.kind}`) : change.kind}</Badge>
									<p>{changeLine(change)}</p>
								</div>
								<span className="text-sm text-muted-foreground whitespace-nowrap">
									{dayText(change.detectedAt)}
								</span>
							</li>
						))}
					</ul>
				)}
			</div>

			<Separator />

			<div className="space-y-2">
				<h3 className="text-sm font-medium text-muted-foreground">{t("trackedPanel.pending")}</h3>
				{details.pendingServices.length === 0 ? (
					<p className="text-muted-foreground">{t("trackedPanel.none")}</p>
				) : (
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>{t("trackedPanel.service")}</TableHead>
								<TableHead>{t("trackedPanel.lodged")}</TableHead>
								<TableHead>{t("trackedPanel.application")}</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{details.pendingServices.map((service, index) => (
								<TableRow key={index}>
									<TableCell className="whitespace-normal">{service.service}</TableCell>
									<TableCell>{dayText(service.applicationDate) ?? ""}</TableCell>
									<TableCell>{service.applicationNumber}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</div>

			<Separator />

			<div className="space-y-2">
				<h3 className="text-sm font-medium text-muted-foreground">{t("trackedPanel.filings")}</h3>
				{filings.length === 0 ? (
					<p className="text-muted-foreground">{t("trackedPanel.none")}</p>
				) : (
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>{t("trackedPanel.form")}</TableHead>
								<TableHead>{t("trackedPanel.madeUpTo")}</TableHead>
								<TableHead>{t("trackedPanel.service")}</TableHead>
								<TableHead>{t("trackedPanel.application")}</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filings.map((filing, index) => (
								<TableRow key={index}>
									<TableCell>{filing.form}</TableCell>
									<TableCell>{dayText(filing.date) ?? ""}</TableCell>
									<TableCell className="whitespace-normal">{filing.service}</TableCell>
									<TableCell>{filing.applicationNumber}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</div>
		</>
	);
}
