import { Component, inject, signal } from '@angular/core';
import { apply, form, FormField, FormRoot } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { errorMessage } from '../../forms/api-errors';
import { focusFirstError } from '../../forms/focus-first-error';
import { FormStatus } from '../../forms/form-status';
import { emailSchema } from '../../forms/schemas';
import { TextField } from '../../forms/text-field';
import { Auth } from '../auth';

@Component({
  selector: 'app-forgot-password',
  imports: [FormField, FormRoot, FormStatus, RouterLink, TextField],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private auth = inject(Auth);

  protected readonly error = signal('');
  protected readonly success = signal('');

  protected readonly forgotForm = form(
    signal({ email: '' }),
    (path) => apply(path.email, emailSchema),
    {
      name: 'forgot-password',
      submission: {
        action: async (field) => {
          this.error.set('');
          this.success.set('');
          try {
            await firstValueFrom(this.auth.forgotPassword(field().value().email));
            this.success.set(
              $localize`:@@forgotPassword.sent:If this address belongs to a confirmed account, a link to reset the password has been sent.`,
            );
          } catch (error) {
            this.error.set(errorMessage(error));
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
