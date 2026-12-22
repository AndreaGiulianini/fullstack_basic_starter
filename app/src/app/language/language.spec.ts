import en from '../../locale/messages.json';
import { currentLanguage, TRANSLATIONS } from './language';

describe('currentLanguage', () => {
  afterEach(() => localStorage.clear());

  it.each([
    [null, ['it-IT', 'en'], 'it'],
    [null, ['xx', 'fr'], 'fr'],
    [null, ['xx'], 'en'],
    ['es', ['it-IT'], 'es'],
  ])(
    'with the choice %s and the languages %j of the browser is %s',
    (choice, languages, expected) => {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
      if (choice) localStorage.setItem('language', choice);

      expect(currentLanguage()).toBe(expected);
    },
  );
});

describe('translations', () => {
  const placeholders = (text: string) => text.match(/{\$\w+}/g) ?? [];

  it.each(Object.entries(TRANSLATIONS))(
    'has every text in %s, with the same placeholders',
    async (_language, load) => {
      const { translations } = (await load()).default;

      expect(Object.keys(translations).sort()).toEqual(Object.keys(en.translations).sort());

      for (const [id, text] of Object.entries(en.translations)) {
        expect(placeholders(translations[id as keyof typeof translations])).toEqual(
          placeholders(text),
        );
      }
    },
  );
});
