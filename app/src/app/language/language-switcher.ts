import { KeyValuePipe } from '@angular/common';
import { Component } from '@angular/core';
import { changeLanguage, currentLanguage, LANGUAGES } from './language';

@Component({
  selector: 'app-language-switcher',
  imports: [KeyValuePipe],
  template: `
    <select
      #select
      name="language"
      aria-label="Select language"
      i18n-aria-label="@@header.language"
      (change)="changeLanguage(select.value)"
    >
      @for (language of languages | keyvalue: null; track language.key) {
        <option [value]="language.key" [selected]="language.key === currentLanguage">
          {{ language.value }}
        </option>
      }
    </select>
  `,
})
export class LanguageSwitcher {
  protected readonly languages = LANGUAGES;
  protected readonly currentLanguage = currentLanguage();
  protected readonly changeLanguage = changeLanguage;
}
