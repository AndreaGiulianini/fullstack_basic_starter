import { loadTranslations } from '@angular/localize';
import { currentLanguage, TRANSLATIONS } from './app/language/language';

// The texts are translated once, when the code that contains them starts: the application is
// imported after the translations
const language = currentLanguage();

if (language !== 'en') {
  loadTranslations((await TRANSLATIONS[language]()).default.translations);
}
document.documentElement.lang = language;

const [{ bootstrapApplication }, { App }, { appConfig }] = await Promise.all([
  import('@angular/platform-browser'),
  import('./app/app'),
  import('./app/app.config'),
]);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
