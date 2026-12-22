import { Component, inject, input, signal } from '@angular/core';
import { apply, form, FormField, FormRoot } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { errorMessage, problemOf } from '../../forms/api-errors';
import { focusFirstError } from '../../forms/focus-first-error';
import { FormStatus } from '../../forms/form-status';
import { newPasswordSchema, repeats } from '../../forms/schemas';
import { TextField } from '../../forms/text-field';
import { Auth } from '../auth';

@Component({
  selector: 'app-reset-password',
  imports: [FormField, FormRoot, FormStatus, RouterLink, TextField],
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
  protected readonly success = signal('');

  protected readonly resetForm = form(
    signal({ newPassword: '', confirmPassword: '' }),
    (path) => {
      apply(path.newPassword, newPasswordSchema);
      repeats(path.confirmPassword, path.newPassword);
    },
    {
      name: 'reset-password',
      submission: {
        action: async (field) => {
          const { newPassword } = field().value();
          this.error.set('');
          this.success.set('');
          try {
            await firstValueFrom(
              this.auth.resetPassword(this.email() ?? '', this.code() ?? '', newPassword),
            );
            this.success.set($localize`:@@resetPassword.changed:Your password has been changed.`);
          } catch (error) {
            this.error.set(
              problemOf(error).errors?.['InvalidToken']
                ? $localize`:@@resetPassword.invalidLink:This link has expired or was already used: ask for a new one.`
                : errorMessage(error),
            );
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
