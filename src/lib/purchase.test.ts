import { describe, expect, it } from "vitest";
import { createPurchaseReporter, type PurchaseEvent } from "./purchase";

function setup({ allowed = true, price = async () => ({ amount: 39.99, currency: "eur" }) } = {}) {
	const sent: PurchaseEvent[] = [];
	const report = createPurchaseReporter({ allowed: () => allowed, price, send: (event) => void sent.push(event) });
	return { report, sent };
}

describe("reporting a purchase", () => {
	it("sends the order's value and the number of reports", async () => {
		const { report, sent } = setup();

		await report("cs_live_secret", 3);

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({
			value: 119.97,
			currency: "EUR",
			items: [{ item_id: "full-company-report", item_name: "Full Company Report", price: 39.99, quantity: 3 }],
		});
	});

	it("names the order the same way each time, without giving away the session id", async () => {
		const { report, sent } = setup();

		await report("cs_live_secret", 1);
		await report("cs_live_secret", 1);
		await report("cs_live_other", 1);

		expect(sent[0].transaction_id).toMatch(/^[0-9a-f]{32}$/);
		expect(sent[1].transaction_id).toBe(sent[0].transaction_id);
		expect(sent[2].transaction_id).not.toBe(sent[0].transaction_id);
		expect(JSON.stringify(sent)).not.toContain("cs_live");
	});

	it("sends nothing without consent to analytics", async () => {
		const { report, sent } = setup({ allowed: false });

		await report("cs_live_secret", 1);

		expect(sent).toEqual([]);
	});

	it("still sends the purchase, without a value, when the price cannot be loaded", async () => {
		const { report, sent } = setup({ price: () => Promise.reject(new Error("backend down")) });

		await report("cs_live_secret", 2);

		expect(sent).toHaveLength(1);
		expect(sent[0].value).toBeUndefined();
		expect(sent[0].items[0].quantity).toBe(2);
	});
});
