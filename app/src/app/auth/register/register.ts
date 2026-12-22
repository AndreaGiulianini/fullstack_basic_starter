import { Component, inject, signal } from '@angular/core';
import {
  apply,
  email,
  form,
  FormField,
  FormRoot,
  required,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { fieldErrors } from '../../forms/api-errors';
import { FieldError } from '../../forms/field-error';
import { focusFirstError } from '../../forms/focus-first-error';
import { Auth } from '../auth';
import { newPasswordSchema } from '../new-password';

@Component({
  selector: 'app-register',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  templateUrl: './register.html',
})
export class Register {
  private auth = inject(Auth);
  private router = inject(Router);

  protected readonly error = signal('');

  protected readonly registerForm = form(
    signal({ email: '', password: '', confirmPassword: '' }),
    (path) => {
      required(path.email, { message: 'Email is required' });
      email(path.email, { message: 'Invalid email format' });
      apply(path.password, newPasswordSchema);
      validate(path.confirmPassword, ({ value, valueOf }) =>
        value() === valueOf(path.password)
          ? undefined
          : { kind: 'passwordMismatch', message: 'Passwords do not match' },
      );
    },
    {
      submission: {
        action: async (field) => {
          const { email, password } = field().value();
          this.error.set('');
          try {
            await firstValueFrom(this.auth.register(email, password));
            await firstValueFrom(this.auth.login(email, password, false));
            await this.router.navigateByUrl('/');
            return;
          } catch (error) {
            const errors = fieldErrors(error, (rule) => {
              if (rule.startsWith('Password')) return field.password;
              // The user name is the email too, so the API reports a duplicate twice
              return rule === 'DuplicateUserName' ? undefined : field.email;
            });
            if (errors.length === 0) this.error.set('Registration failed, try again');
            return errors;
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
