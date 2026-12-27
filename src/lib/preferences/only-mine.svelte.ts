const KEY = 'tintea:only-mine';

/** Whether suggestions are limited to owned paints. */
export class OnlyMine {
	on = $state(false);
	readonly #storage: () => Pick<Storage, 'getItem' | 'setItem'>;

	/** Storage is read through a function because browsers may throw on access. */
	constructor(storage: () => Pick<Storage, 'getItem' | 'setItem'>) {
		this.#storage = storage;
		try {
			this.on = storage().getItem(KEY) === 'true';
		} catch {
			// Storage is blocked: the default applies.
		}
	}

	toggle() {
		this.on = !this.on;
		try {
			this.#storage().setItem(KEY, String(this.on));
		} catch {
			// Storage is blocked or full: the choice lasts until the page closes.
		}
	}
}

export const onlyMine = new OnlyMine(() => localStorage);
