import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth/auth';
import { errorMessage } from '../forms/api-errors';
import { LanguageSwitcher } from '../language/language-switcher';
import { ThemeSwitcher } from '../theme/theme-switcher';

@Component({
  selector: 'app-header',
  imports: [LanguageSwitcher, RouterLink, ThemeSwitcher],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private auth = inject(Auth);
  private router = inject(Router);

  protected readonly user = this.auth.user;
  protected readonly error = signal('');

  protected logout(): void {
    this.error.set('');
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/']),
      error: (error) => {
        // Without a user the session had already ended, as the interceptor has found out
        if (this.user()) {
          this.error.set(errorMessage(error));
        }
      },
    });
  }
}
