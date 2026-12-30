// Tells Google Analytics about a paid order of reports, so that ads can be judged by the orders they lead to.

export type PurchaseEvent = {
	transaction_id: string;
	/** The order's total with VAT. Missing when the price could not be loaded. */
	value?: number;
	currency?: string;
	items: [{ item_id: string; item_name: string; price?: number; quantity: number }];
};

export type PurchasePorts = {
	allowed(): boolean;
	/** One report's price in euros, not cents. */
	price(): Promise<{ amount: number; currency: string }>;
	send(event: PurchaseEvent): void;
};

/**
 * The same id for the same order, so that Google counts a reloaded page once. Hashed, because
 * whoever knows the session id can read the order.
 */
async function transactionId(sessionId: string) {
	const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sessionId));
	return Array.from(new Uint8Array(hash).slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function createPurchaseReporter(ports: PurchasePorts) {
	return async (sessionId: string, reports: number): Promise<void> => {
		if (!ports.allowed()) return;
		const [id, price] = await Promise.all([transactionId(sessionId), ports.price().catch(() => null)]);
		const item = { item_id: "full-company-report", item_name: "Full Company Report", quantity: reports };
		ports.send(
			price
				? {
						transaction_id: id,
						value: Math.round(price.amount * reports * 100) / 100,
						currency: price.currency.toUpperCase(),
						items: [{ ...item, price: price.amount }],
					}
				: { transaction_id: id, items: [item] }
		);
	};
}
