import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setAccessTokenSource, userApi } from "@/api/userApi";
import { inLanguage } from "@/i18n/testing";
import { plansApi } from "./plansApi";

/** Stands in for the network: records each request and answers with `reply`. */
function fakeNetwork(reply: unknown) {
  const requests: InternalAxiosRequestConfig[] = [];
  userApi.defaults.adapter = async (config) => {
    requests.push(config);
    return { data: reply, status: 200, statusText: "OK", headers: {}, config };
  };
  return requests;
}

/** Stands in for the network answering every request with this status code and body. */
function failingNetwork(status: number, data: unknown) {
  userApi.defaults.adapter = async (config) => {
    throw new AxiosError(
      "Request failed",
      AxiosError.ERR_BAD_RESPONSE,
      config,
      null,
      {
        data,
        status,
        statusText: "",
        headers: {},
        config,
      },
    );
  };
}

describe("plansApi", () => {
  const adapter = userApi.defaults.adapter;

  beforeEach(() => setAccessTokenSource(async () => "marias-token"));
  afterEach(() => {
    userApi.defaults.adapter = adapter;
  });

  it("lists the plans", async () => {
    const offers = [{ plan: "free", slots: 1, swapsAMonth: 0, price: null }];
    const requests = fakeNetwork(offers);

    expect(await plansApi.list()).toEqual(offers);

    expect(`${requests[0].method} ${requests[0].url}`).toBe("get /plans");
  });

  it("starts a plan and opens the portal as the signed-in user", async () => {
    const requests = fakeNetwork({ url: "https://pay.test/somewhere" });

    const started = await plansApi.start("starter");
    const portal = await plansApi.portal();

    expect(requests.map((r) => `${r.method} ${r.url}`)).toEqual([
      "post /plans/checkout",
      "post /plans/portal",
    ]);
    expect(JSON.parse(requests[0].data)).toEqual({ plan: "starter", language: "en" });
    expect(requests[0].headers.Authorization).toBe("Bearer marias-token");
    expect(started).toEqual({ url: "https://pay.test/somewhere" });
    expect(portal).toEqual({ url: "https://pay.test/somewhere" });
  });

  it("opens the portal on going to a plan when one is given", async () => {
    const requests = fakeNetwork({ url: "https://pay.test/somewhere" });

    await plansApi.portal("free");

    expect(`${requests[0].method} ${requests[0].url}`).toBe(
      "post /plans/portal",
    );
    expect(JSON.parse(requests[0].data)).toEqual({
      plan: "free",
      language: "en",
    });
  });

  it("opens the payment page and the portal in the page's language", async () => {
    await inLanguage("ru");
    const requests = fakeNetwork({ url: "https://pay.test/somewhere" });

    await plansApi.start("pro");
    await plansApi.portal();

    expect(requests.map((r) => JSON.parse(r.data).language)).toEqual([
      "ru",
      "ru",
    ]);
  });

  it("keeps a plan that is ending", async () => {
    const requests = fakeNetwork("");

    await plansApi.keep();

    expect(`${requests[0].method} ${requests[0].url}`).toBe("post /plans/keep");
    expect(requests[0].headers.Authorization).toBe("Bearer marias-token");
  });

  it("words a refusal the backend gives a code for in the page's language", async () => {
    await inLanguage("el");
    failingNetwork(409, {
      code: "already-on-a-plan",
      message:
        "You already have a plan. Change or cancel it from the plans page.",
    });

    await expect(plansApi.start("pro")).rejects.toThrow(
      "Έχετε ήδη πρόγραμμα. Αλλάξτε το ή ακυρώστε το από τη σελίδα προγραμμάτων.",
    );
  });

  it("says the backend's own words for a code it does not know", async () => {
    failingNetwork(409, { code: "something-new", message: "Something new." });

    await expect(plansApi.keep()).rejects.toThrow("Something new.");
  });

  it("says what the backend said when it refuses", async () => {
    failingNetwork(
      409,
      "You already have a plan. Change or cancel it from the plans page.",
    );

    await expect(plansApi.start("pro")).rejects.toThrow(
      "You already have a plan. Change or cancel it from the plans page.",
    );
    await expect(plansApi.portal()).rejects.toThrow(
      "You already have a plan. Change or cancel it from the plans page.",
    );
  });

  it("passes a failure with nothing said on", async () => {
    failingNetwork(500, null);

    await expect(plansApi.start("pro")).rejects.toThrow("Request failed");
  });
});
