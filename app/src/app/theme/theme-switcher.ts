import { Component } from '@angular/core';

const STORAGE_KEY = 'theme';

/**
 * The choice of the theme: without one, it is the theme of the system
 *
 * Every color of styles.scss has a light and a dark value, and `color-scheme` tells which one to
 * use. When the page loads, the script in index.html sets it before the first paint
 */
@Component({
  selector: 'app-theme-switcher',
  template: `
    <select
      #select
      name="theme"
      aria-label="Select theme"
      i18n-aria-label="@@header.theme"
      [value]="currentTheme"
      (change)="changeTheme(select.value)"
    >
      <option value="" i18n="@@theme.system">System</option>
      <option value="light" i18n="@@theme.light">Light</option>
      <option value="dark" i18n="@@theme.dark">Dark</option>
    </select>
  `,
})
export class ThemeSwitcher {
  protected readonly currentTheme = localStorage.getItem(STORAGE_KEY) ?? '';

  protected changeTheme(theme: string): void {
    localStorage.setItem(STORAGE_KEY, theme);
    document.documentElement.style.colorScheme = theme;
  }
}
