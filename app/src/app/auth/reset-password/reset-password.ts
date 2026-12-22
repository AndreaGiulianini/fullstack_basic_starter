import { Component, inject, input, signal } from '@angular/core';
import { apply, form, FormField, FormRoot, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { fieldErrors, problemOf } from '../../forms/api-errors';
import { FieldError } from '../../forms/field-error';
import { focusFirstError } from '../../forms/focus-first-error';
import { Auth } from '../auth';
import { newPasswordSchema } from '../new-password';

@Component({
  selector: 'app-reset-password',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  templateUrl: './reset-password.html',
})
export class ResetPassword {
  private auth = inject(Auth);

  /**
   * The parameters of the link in the email
   */
  readonly email = input<string>();
  readonly code = input<string>();

  protected readonly error = signal('');
  protected readonly submitted = signal(false);

  protected readonly resetForm = form(
    signal({ newPassword: '', confirmPassword: '' }),
    (path) => {
      apply(path.newPassword, newPasswordSchema);
      validate(path.confirmPassword, ({ value, valueOf }) =>
        value() === valueOf(path.newPassword)
          ? undefined
          : { kind: 'passwordMismatch', message: 'Passwords do not match' },
      );
    },
    {
      submission: {
        action: async (field) => {
          this.error.set('');
          try {
            await firstValueFrom(
              this.auth.resetPassword(
                this.email() ?? '',
                this.code() ?? '',
                field().value().newPassword,
              ),
            );
            this.submitted.set(true);
            return;
          } catch (error) {
            const errors = fieldErrors(error, (rule) =>
              rule.startsWith('Password') ? field.newPassword : undefined,
            );
            if (errors.length === 0) {
              this.error.set(
                problemOf(error).errors?.['InvalidToken']
                  ? 'This link has expired or was already used: ask for a new one'
                  : 'Failed to save the password, try again',
              );
            }
            return errors;
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
