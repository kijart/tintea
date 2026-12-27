import { getLocale, setLocale, type Locale } from '../paraglide/runtime.js';

class Language {
	current = $state<Locale>(getLocale());

	/** Changes without reloading, so the choice also works when it cannot be saved. */
	set(locale: Locale) {
		void setLocale(locale, { reload: false });
		this.current = locale;
	}
}

export const language = new Language();
