import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { FieldError } from '../../forms/field-error';
import { focusFirstError } from '../../forms/focus-first-error';
import { Auth } from '../auth';

@Component({
  selector: 'app-forgot-password',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private auth = inject(Auth);

  protected readonly error = signal('');
  protected readonly submitted = signal(false);

  protected readonly forgotForm = form(
    signal({ email: '' }),
    (path) => {
      required(path.email, { message: 'Email is required' });
      email(path.email, { message: 'Invalid email format' });
    },
    {
      submission: {
        action: async (field) => {
          this.error.set('');
          try {
            await firstValueFrom(this.auth.forgotPassword(field().value().email));
            this.submitted.set(true);
          } catch {
            this.error.set('Failed to send the email, try again');
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
