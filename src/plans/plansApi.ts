import { userApi } from "@/api/userApi";
import { refusalOf } from "@/api/refusal";
import { currentLanguage } from "@/i18n";
import type { PlanOffer, PlansPort } from "./Plans";

/** A refusal is worded in the page's language; any other failure is passed on. */
async function saying<T>(request: Promise<{ data: T }>): Promise<T> {
  try {
    return (await request).data;
  } catch (error) {
    const said = refusalOf(error);
    if (said) throw new Error(said);
    throw error;
  }
}

/**
 * The backend's plan routes. The payment page and the portal open in the page's language, and
 * send the user back to the plans page in it.
 */
export const plansApi: PlansPort = {
  list: async () => (await userApi.get<PlanOffer[]>("/plans")).data,
  start: (plan) =>
    saying(
      userApi.post<{ url: string }>("/plans/checkout", {
        plan,
        language: currentLanguage(),
      }),
    ),
  keep: async () => {
    await saying(userApi.post("/plans/keep"));
  },
  portal: (to) =>
    saying(
      userApi.post<{ url: string }>(
        "/plans/portal",
        to
          ? { plan: to, language: currentLanguage() }
          : { language: currentLanguage() },
      ),
    ),
};
