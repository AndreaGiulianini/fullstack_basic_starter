import { Component, inject, input, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { problemOf } from '../../forms/api-errors';
import { FieldError } from '../../forms/field-error';
import { focusFirstError } from '../../forms/focus-first-error';
import { Auth } from '../auth';

/**
 * The reasons that the API gives for refusing a login
 */
const LOGIN_ERRORS: Record<string, string | undefined> = {
  Failed: 'Wrong email or password',
  LockedOut: 'Too many attempts: try again in a few minutes',
};

@Component({
  selector: 'app-login',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private auth = inject(Auth);
  private router = inject(Router);

  /**
   * The page that asked for the login: the router reads it from the address
   */
  readonly returnUrl = input<string>();

  protected readonly error = signal('');

  protected readonly loginForm = form(
    signal({ email: '', password: '', rememberMe: false }),
    (path) => {
      required(path.email, { message: 'Email is required' });
      email(path.email, { message: 'Invalid email format' });
      required(path.password, { message: 'Password is required' });
    },
    {
      submission: {
        action: async (field) => {
          const { email, password, rememberMe } = field().value();
          this.error.set('');
          try {
            await firstValueFrom(this.auth.login(email, password, rememberMe));
            await this.router.navigateByUrl(this.returnUrl() ?? '/');
          } catch (error) {
            const reason = problemOf(error).detail ?? '';
            this.error.set(LOGIN_ERRORS[reason] ?? 'Login failed, try again');
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
