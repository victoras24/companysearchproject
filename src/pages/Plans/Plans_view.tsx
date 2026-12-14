import { useEffect } from "react";
import { useSearchParams } from "react-router";
import i18n from "i18next";
import { observer } from "mobx-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { ask } from "@/app/dialog";
import { box, Failed, Loading, Page, PageHeader, Spinner } from "@/app/ui";
import {
  amountText,
  arrivalNote,
  arrivalOf,
  endText,
  planLabel,
  plans,
  planStep,
  type PlanOffer,
} from "@/plans";
import { tracking } from "@/tracking";

const swapsLine = (offer: PlanOffer) =>
  offer.plan === "free"
    ? i18n.t("app:plans.freeLine")
    : offer.swapsAMonth > 0
      ? i18n.t("app:plans.swapsLine", { count: offer.swapsAMonth })
      : i18n.t("app:plans.noSwapsLine");

/**
 * The four plans. A plan is started on the payment provider's page and changed or cancelled on
 * its portal; the user comes back here from both, and is told what came of it.
 */
const Plans = observer(() => {
  const { t } = useTranslation("app");
  const [search] = useSearchParams();
  // The plan the user is on comes with their tracking.
  const current = tracking.status === "loaded" ? tracking.plan : null;
  // A cancelled plan stays until the period paid for is over.
  const endsAt =
    current !== null && current !== "free" ? tracking.planEndsAt : null;

  useEffect(() => plans.load(), []);

  const arrival = arrivalNote(arrivalOf(search), current);
  const waiting = arrival?.waiting === true && current !== null;

  // The provider tells the backend a little after it sends the user back.
  useEffect(() => {
    if (waiting) void tracking.expectPlanChange();
  }, [waiting]);

  const say = (result: { ok: true } | { ok: false; message: string }) => {
    if (!result.ok) toast.error(result.message);
  };

  const askToCancel = () =>
    ask(
      {
        title: current
          ? t("plans.cancelTitle", { plan: planLabel(current) })
          : t("plans.cancelTitleAny"),
        body: t("plans.cancelBody"),
        confirm: t("plans.cancelPlan"),
        danger: true,
      },
      async () => say(await plans.cancel()),
    );

  const keep = async () => {
    const result = await plans.keep();
    if (!result.ok) return say(result);
    tracking.planKept();
    toast.success(
      current
        ? t("plans.kept", { plan: planLabel(current) })
        : t("plans.keptAny"),
    );
  };

  const busy = current === null || plans.pending !== null;
  // The cards wait for the user's plan, so they do not first show Free and then change.
  const loading =
    plans.status === "idle" ||
    plans.status === "loading" ||
    tracking.status === "idle" ||
    tracking.status === "loading";

  return (
    <Page>
      <PageHeader
        title={t("plans.title")}
        subtitle={t("plans.subtitle")}
      />

      {arrival && (
        <div
          className={`${box} mt-[22px] flex items-center gap-2.5 px-4 py-3 text-[14px]`}
        >
          {arrival.waiting ? (
            <Spinner />
          ) : (
            <Check
              className="size-4 flex-none text-primary-text"
              strokeWidth={2.4}
            />
          )}
          {arrival.text}
        </div>
      )}

      {loading && plans.status !== "error" && (
        <Loading className="mt-6 h-[230px]" />
      )}

      {plans.status === "error" && (
        <Failed onRetry={plans.load} className="mt-6">
          {t("plans.loadFailed")}
        </Failed>
      )}

      {plans.status === "loaded" && !loading && (
        <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">
          {plans.offers.map((offer) => {
            const name = planLabel(offer.plan);
            const step = planStep(current, offer.plan);
            const isCurrent = current === offer.plan;
            const primary = step === "start" || step === "upgrade";

            const press = async () => {
              if (step === "manage") say(await plans.manage());
              else if (step === "start") say(await plans.start(offer.plan));
              else if (step === "upgrade" || step === "downgrade")
                say(await plans.switchTo(offer.plan));
              else if (step === "cancel") askToCancel();
            };
            const leaving =
              plans.pending ===
              (step === "manage"
                ? "portal"
                : step === "cancel"
                  ? "cancel"
                  : offer.plan);

            return (
              <div
                key={offer.plan}
                className={`flex flex-col rounded-[14px] bg-surface p-5 ${
                  isCurrent
                    ? "shadow-[0_0_0_2px_var(--primary)]"
                    : "shadow-[0_0_0_1px_var(--border)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-semibold">{name}</span>
                  {isCurrent && (
                    <span className="text-[12px] font-medium text-primary-text">
                      {endsAt ? endText(endsAt) : t("plans.current")}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-[28px] font-semibold tracking-[-0.02em]">
                    {amountText(offer)}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    {offer.price ? t("plans.perMonth") : t("plans.forever")}
                  </span>
                </div>
                <div className="mt-3 text-[14px]">
                  {t("plans.tracked", { count: offer.slots })}
                </div>
                <div className="mt-1 flex-1 text-[13px] leading-[1.45] text-muted-foreground">
                  {swapsLine(offer)}
                </div>
                <button
                  type="button"
                  disabled={
                    busy ||
                    step === "current" ||
                    (step === "cancel" && endsAt !== null)
                  }
                  onClick={press}
                  className={`mt-[18px] flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-[13.5px] font-medium disabled:cursor-default min-[860px]:h-8 ${
                    primary
                      ? "bg-primary text-primary-foreground"
                      : "bg-field text-foreground"
                  } ${plans.pending !== null && !leaving ? "opacity-40" : ""}`}
                >
                  {leaving && <Spinner onAccent={primary} />}
                  {step === "current"
                    ? t("plans.currentPlan")
                    : step === "manage"
                      ? t("plans.manage")
                      : step === "cancel" && endsAt
                        ? t("plans.nextPlan")
                        : primary
                          ? t("plans.upgradeTo", { plan: name })
                          : t("plans.switchTo", { plan: name })}
                </button>
                {step === "manage" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={endsAt ? keep : askToCancel}
                    className="mt-1.5 cursor-pointer p-1 text-[13px] text-muted-foreground hover:text-foreground disabled:cursor-default disabled:opacity-40"
                  >
                    {endsAt ? t("plans.keep") : t("plans.cancelPlan")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mx-1 mt-5 max-w-[660px] text-[13px] leading-[1.55] text-muted-foreground">
        {t("plans.footnote")}
      </div>
    </Page>
  );
});

export default Plans;
