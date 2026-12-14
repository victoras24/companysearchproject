import { isAxiosError } from "axios";
import { refusalOf } from "@/api/refusal";
import { userApi } from "@/api/userApi";
import { slotUsed, type TrackedDetails, type TrackingContents, type TrackingPort } from "./Tracking";

const path = (key: { organisationTypeCode: string; registrationNo: string }) =>
	`${encodeURIComponent(key.organisationTypeCode)}/${encodeURIComponent(key.registrationNo)}`;

/**
 * A write the plan does not allow (409) fails with the backend's reason, in the page's language;
 * one with no reason with `otherwise`. Any other failure is passed on.
 */
async function refusable(request: Promise<unknown>, otherwise?: () => string) {
	try {
		await request;
	} catch (error) {
		if (isAxiosError(error) && error.response?.status === 409) {
			const reason = refusalOf(error) ?? otherwise?.();
			if (reason) throw new Error(reason);
		}
		throw error;
	}
}

/** The backend's tracking routes. */
export const trackingApi: TrackingPort = {
	load: async () => (await userApi.get<TrackingContents>("/tracking")).data,
	// 409: the plan has no slot left, or no swap; the backend says which.
	track: (key) => refusable(userApi.put(`/tracking/${path(key)}`), slotUsed),
	untrack: (key) => refusable(userApi.delete(`/tracking/${path(key)}`)),
	activate: (key, inPlaceOf) =>
		refusable(userApi.put(`/tracking/${path(key)}/active`, inPlaceOf ? { inPlaceOf } : undefined)),
	details: async (key) => (await userApi.get<TrackedDetails>(`/tracking/${path(key)}`)).data,
};
