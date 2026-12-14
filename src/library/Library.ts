import i18n from "i18next";
import { action, makeObservable, observable } from "mobx";
import { messageOf } from "@/api/refusal";
import type { StatusGroup } from "@/organisation/organisation";
import type { SectorProposal } from "./sectorGroups";

/** A saved organisation with the registry's current facts, as the backend returns it. */
export type LibraryCompany = {
	organisationTypeCode: string;
	registrationNo: string;
	organisationName: string | null;
	organisationType: string | null;
	statusGroup: StatusGroup;
	statusText: string | null;
	statusDate: string | null;
	/** False when the registry no longer has it; then the name is the one it was saved under. */
	inRegistry: boolean;
	/** The NACE section letter CYSTAT lists it in, or null for none. Missing from a backend that does not send it yet. */
	sector: string | null;
};

export type LibraryGroup = { id: string; name: string; companies: LibraryCompany[] };
export type LibraryContents = { favourites: LibraryCompany[]; groups: LibraryGroup[] };

/** What identifies an organisation: its type code together with its registration number. */
export type OrganisationKey = {
	organisationTypeCode?: string | null;
	registrationNo?: string | null;
};

type Key = { organisationTypeCode: string; registrationNo: string };

/** The backend's library routes, called as the signed-in user. They reject on failure. */
export interface LibraryPort {
	load(): Promise<LibraryContents>;
	addFavourite(key: Key): Promise<void>;
	removeFavourite(key: Key): Promise<void>;
	createGroup(name: string): Promise<LibraryGroup>;
	deleteGroup(groupId: string): Promise<void>;
	addToGroup(groupId: string, key: Key): Promise<void>;
	removeFromGroup(groupId: string, key: Key): Promise<void>;
}

export type LibraryStatus = "idle" | "loading" | "loaded" | "error";
export type Failure = { ok: false; message: string };
export type Done = { ok: true } | Failure;

/** What sorting the saved companies into sector groups did, enough to undo it. */
export type SectorGroupsResult = {
	/** The groups made, in the order they show. */
	created: { id: string; name: string }[];
	/** The groups that were there, with the companies put in them. */
	updated: { id: string; name: string; added: LibraryCompany[] }[];
	/** The writes that failed. */
	failed: number;
};

const NOT_SIGNED_IN = () => i18n.t("save.notSignedIn");

/**
 * The signed-in user's favourites and groups, held in memory and loaded from the backend. Groups
 * are independent of favourites. Every write goes to the backend first and changes the state
 * only when it succeeded, so pages never patch anything themselves.
 */
export class Library {
	@observable.ref accessor status: LibraryStatus = "idle";
	@observable.ref accessor favourites: LibraryCompany[] = [];
	@observable.ref accessor groups: LibraryGroup[] = [];
	@observable.ref private accessor busy: ReadonlySet<string> = new Set();

	private readonly port: LibraryPort;
	private userId: string | null = null;

	constructor(port: LibraryPort) {
		this.port = port;
		makeObservable(this);
	}

	get favouriteCount() {
		return this.favourites.length;
	}

	get groupCount() {
		return this.groups.length;
	}

	/** Loads the library of the user who signed in; clears it when nobody is signed in. */
	@action
	followUser = (userId: string | null) => {
		if (userId === this.userId) return;
		this.userId = userId;
		this.favourites = [];
		this.groups = [];
		this.busy = new Set();
		this.status = "idle";
		if (userId) this.reload();
	};

	@action
	reload = () => {
		const userId = this.userId;
		if (!userId) return;
		this.status = "loading";

		this.port.load().then(
			action((contents: LibraryContents) => {
				if (this.userId !== userId) return;
				this.favourites = contents.favourites;
				this.groups = contents.groups;
				this.status = "loaded";
			}),
			action(() => {
				if (this.userId !== userId) return;
				this.status = "error";
			})
		);
	};

	isSaved = (organisation: OrganisationKey): boolean => {
		const id = idOf(organisation);
		return id !== null && this.favourites.some((f) => idOf(f) === id);
	};

	/** True while a favourite write for this organisation is on its way. */
	isBusy = (organisation: OrganisationKey): boolean => {
		const id = idOf(organisation);
		return id !== null && this.busy.has(id);
	};

	toggleFavourite = async (
		company: LibraryCompany
	): Promise<{ ok: true; saved: boolean } | Failure> => {
		if (this.isSaved(company)) {
			const removed = await this.removeFavourite(company);
			return removed.ok ? { ok: true, saved: false } : removed;
		}

		const added = await this.write(company, (key) => this.port.addFavourite(key), () => {
			this.favourites = [company, ...this.favourites];
		});
		return added.ok ? { ok: true, saved: true } : added;
	};

	removeFavourite = (company: OrganisationKey): Promise<Done> =>
		this.write(company, (key) => this.port.removeFavourite(key), (id) => {
			this.favourites = this.favourites.filter((f) => idOf(f) !== id);
		});

	/** The new group comes first. */
	createGroup = async (name: string): Promise<{ ok: true; group: LibraryGroup } | Failure> => {
		const trimmed = name.trim();
		if (!trimmed) return { ok: false, message: "The group needs a name." };

		let created: LibraryGroup | null = null;
		const result = await this.attempt(
			() => this.port.createGroup(trimmed),
			(group) => {
				created = group;
				this.groups = [group, ...this.groups];
			}
		);
		if (!result.ok) return result;
		return created ? { ok: true, group: created } : { ok: false, message: NOT_SIGNED_IN() };
	};

	/**
	 * Makes the proposed sector groups and fills the existing ones, one write after another. The
	 * new groups are made last first, so they come first in the order proposed. A write that fails
	 * is counted and the rest go on; a group that could not be made gets none of its companies.
	 */
	applySectorGroups = async (proposals: SectorProposal[]): Promise<SectorGroupsResult> => {
		const result: SectorGroupsResult = { created: [], updated: [], failed: 0 };

		for (const proposal of proposals.filter((p) => p.existingGroupId === null).reverse()) {
			const made = await this.createGroup(proposal.name);
			if (!made.ok) {
				result.failed++;
				continue;
			}
			result.created.unshift({ id: made.group.id, name: made.group.name });
			for (const company of proposal.toAdd) {
				if (!(await this.addToGroup(made.group.id, company)).ok) result.failed++;
			}
		}

		for (const proposal of proposals) {
			const groupId = proposal.existingGroupId;
			if (groupId === null) continue;

			const added: LibraryCompany[] = [];
			for (const company of proposal.toAdd) {
				const put = await this.addToGroup(groupId, company);
				if (!put.ok) result.failed++;
				else if (put.added) added.push(company);
			}
			const name = this.groups.find((g) => g.id === groupId)?.name ?? proposal.name;
			if (added.length > 0) result.updated.push({ id: groupId, name, added });
		}

		return result;
	};

	/** Takes back what applying the sector groups did: deletes the groups it made and takes out what it added. */
	undoSectorGroups = async (done: SectorGroupsResult): Promise<{ failed: number }> => {
		let failed = 0;
		for (const group of done.created) {
			if (!(await this.deleteGroup(group.id)).ok) failed++;
		}
		for (const group of done.updated) {
			for (const company of group.added) {
				if (!(await this.removeFromGroup(group.id, company)).ok) failed++;
			}
		}
		return { failed };
	};

	deleteGroup = (groupId: string): Promise<Done> =>
		this.attempt(
			() => this.port.deleteGroup(groupId),
			() => {
				this.groups = this.groups.filter((g) => g.id !== groupId);
			}
		);

	/** `added` is false when the group already had the company. */
	addToGroup = async (
		groupId: string,
		company: LibraryCompany
	): Promise<{ ok: true; added: boolean } | Failure> => {
		const group = this.groups.find((g) => g.id === groupId);
		const key = keyOf(company);
		if (!group || !key) return { ok: false, message: "Group not found" };

		const id = idOf(key);
		if (group.companies.some((c) => idOf(c) === id)) return { ok: true, added: false };

		const result = await this.attempt(
			() => this.port.addToGroup(groupId, key),
			() => this.changeGroup(groupId, (companies) => [company, ...companies])
		);
		return result.ok ? { ok: true, added: true } : result;
	};

	removeFromGroup = async (groupId: string, company: OrganisationKey): Promise<Done> => {
		const key = keyOf(company);
		if (!key) return { ok: false, message: "This company cannot be removed." };

		const id = idOf(key);
		return this.attempt(
			() => this.port.removeFromGroup(groupId, key),
			() => this.changeGroup(groupId, (companies) => companies.filter((c) => idOf(c) !== id))
		);
	};

	private changeGroup(groupId: string, change: (companies: LibraryCompany[]) => LibraryCompany[]) {
		this.groups = this.groups.map((g) =>
			g.id === groupId ? { ...g, companies: change(g.companies) } : g
		);
	}

	/** A favourite write: marks the organisation busy for its duration. */
	private async write(
		organisation: OrganisationKey,
		send: (key: Key) => Promise<void>,
		apply: (id: string) => void
	): Promise<Done> {
		const key = keyOf(organisation);
		if (!key) return { ok: false, message: "This company cannot be saved." };

		const id = idOf(key)!;
		this.setBusy(id, true);
		try {
			return await this.attempt(() => send(key), () => apply(id));
		} finally {
			this.setBusy(id, false);
		}
	}

	/** Sends a write and applies its change only if it succeeded and the user is still the same. */
	private async attempt<T>(send: () => Promise<T>, apply: (result: T) => void): Promise<Done> {
		const userId = this.userId;
		if (!userId) return { ok: false, message: NOT_SIGNED_IN() };

		try {
			const result = await send();
			if (this.userId === userId) action(() => apply(result))();
			return { ok: true };
		} catch (error) {
			return {
				ok: false,
				message: messageOf(error, () => i18n.t("save.failed")),
			};
		}
	}

	@action
	private setBusy(id: string, busy: boolean) {
		const next = new Set(this.busy);
		if (busy) next.add(id);
		else next.delete(id);
		this.busy = next;
	}
}

/** One text for an organisation's key, e.g. for a list key or a drag id. */
export const companyId = (company: LibraryCompany) =>
	`${company.organisationTypeCode}/${company.registrationNo}`;

function keyOf(organisation: OrganisationKey): Key | null {
	const organisationTypeCode = organisation.organisationTypeCode?.trim().toUpperCase();
	const registrationNo = organisation.registrationNo?.trim();
	return organisationTypeCode && registrationNo ? { organisationTypeCode, registrationNo } : null;
}

function idOf(organisation: OrganisationKey): string | null {
	const key = keyOf(organisation);
	return key ? `${key.organisationTypeCode}/${key.registrationNo}` : null;
}
