export const LANGUAGES = {
  en: 'English',
  it: 'Italiano',
  es: 'Español',
  fr: 'Français',
};

export type Language = keyof typeof LANGUAGES;

/**
 * The texts in the other languages: the English ones are in the code
 */
export const TRANSLATIONS = {
  it: () => import('../../locale/messages.it.json'),
  es: () => import('../../locale/messages.es.json'),
  fr: () => import('../../locale/messages.fr.json'),
};

const STORAGE_KEY = 'language';

/**
 * The language that the user has chosen or, before that, the first one of the browser that the
 * application knows
 */
export function currentLanguage(): Language {
  return (
    [localStorage.getItem(STORAGE_KEY) ?? '', ...navigator.languages]
      .map((language) => language.slice(0, 2))
      .find((language): language is Language => language in LANGUAGES) ?? 'en'
  );
}

/**
 * Saves the choice and loads the page again, because the texts are translated once (see main.ts)
 */
export function changeLanguage(language: string): void {
  localStorage.setItem(STORAGE_KEY, language);
  window.location.reload();
}
