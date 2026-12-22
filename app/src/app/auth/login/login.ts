import {
  afterNextRender,
  Component,
  inject,
  Injector,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { apply, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { errorMessage, problemOf, TOO_MANY_ATTEMPTS } from '../../forms/api-errors';
import { focusFirstError } from '../../forms/focus-first-error';
import { FormStatus } from '../../forms/form-status';
import { emailSchema, REQUIRED } from '../../forms/schemas';
import { TextField } from '../../forms/text-field';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  imports: [FormField, FormRoot, FormStatus, RouterLink, TextField],
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(Auth);
  private injector = inject(Injector);
  private router = inject(Router);

  /**
   * The page that asked for the login: the router reads it from the address
   */
  readonly returnUrl = input<string>();

  protected readonly error = signal('');

  private readonly credentials = signal({ email: '', password: '', rememberMe: false, code: '' });

  /**
   * True after the right password of a user with the two-factor authentication, until the email
   * changes
   */
  protected readonly asksForCode = linkedSignal({
    source: () => this.credentials().email,
    computation: () => false,
  });

  protected readonly loginForm = form(
    this.credentials,
    (path) => {
      apply(path.email, emailSchema);
      required(path.password, { message: REQUIRED });
      required(path.code, { message: REQUIRED, when: () => this.asksForCode() });
    },
    {
      name: 'login',
      submission: {
        action: async (field) => {
          this.error.set('');
          try {
            await firstValueFrom(this.auth.login(field().value()));
            await this.router.navigateByUrl(this.returnUrl() ?? '/');
          } catch (error) {
            this.explain(error);
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );

  private explain(error: unknown): void {
    switch (problemOf(error).detail) {
      case 'RequiresTwoFactor':
        this.askForCode();
        break;
      case 'Failed':
        this.error.set(
          this.asksForCode()
            ? $localize`:@@login.wrongCode:Wrong code`
            : $localize`:@@login.wrongCredentials:Wrong email or password`,
        );
        break;
      case 'LockedOut':
        this.error.set(TOO_MANY_ATTEMPTS);
        break;
      default:
        this.error.set(errorMessage(error));
    }
  }

  /**
   * Shows the field of the code, without errors yet, and moves the focus to it
   */
  private askForCode(): void {
    const code = this.loginForm.code();

    this.asksForCode.set(true);
    code.reset();
    afterNextRender(() => code.focusBoundControl(), { injector: this.injector });
  }
}
