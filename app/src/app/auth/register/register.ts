import { Component, inject, signal } from '@angular/core';
import { apply, form, FormField, FormRoot } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { errorMessage, problemOf } from '../../forms/api-errors';
import { focusFirstError } from '../../forms/focus-first-error';
import { FormStatus } from '../../forms/form-status';
import { emailSchema, nameSchema, newPasswordSchema, repeats } from '../../forms/schemas';
import { TextField } from '../../forms/text-field';
import { Auth } from '../auth';

@Component({
  selector: 'app-register',
  imports: [FormField, FormRoot, FormStatus, RouterLink, TextField],
  templateUrl: './register.html',
})
export class Register {
  private auth = inject(Auth);
  private router = inject(Router);

  protected readonly error = signal('');

  protected readonly registerForm = form(
    signal({ name: '', email: '', password: '', confirmPassword: '' }),
    (path) => {
      apply(path.name, nameSchema);
      apply(path.email, emailSchema);
      apply(path.password, newPasswordSchema);
      repeats(path.confirmPassword, path.password);
    },
    {
      name: 'register',
      submission: {
        action: async (field) => {
          this.error.set('');
          try {
            await firstValueFrom(this.auth.register(field().value()));
            await this.router.navigateByUrl('/');
          } catch (error) {
            if (problemOf(error).errors?.['DuplicateEmail']) {
              return {
                kind: 'emailTaken',
                message: $localize`:@@register.emailTaken:This email address already has an account`,
                fieldTree: field.email,
              };
            }
            this.error.set(errorMessage(error));
          }
          return undefined;
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
