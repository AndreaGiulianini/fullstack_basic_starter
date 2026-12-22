import { Component, inject, signal } from "@angular/core";
import {
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from "@angular/forms/signals";
import { RouterLink } from "@angular/router";
import { lastValueFrom } from "rxjs";
import { Messages } from "@core/constants/messages.constants";
import { ValidationMessages } from "@core/constants/validation.constants";
import { AuthService } from "@core/services/auth.service";
import { extractErrorMessage } from "@core/utils/error-message";
import { visibleError } from "@core/utils/visible-error";

@Component({
  selector: "app-login",
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: "./login.component.html",
  styleUrl: "./login.component.scss",
})
export class LoginComponent {
  private authService = inject(AuthService);
  protected readonly visibleError = visibleError;

  protected readonly error = signal<string | null>(null);

  protected readonly loginForm = form(
    signal({ email: "", password: "", rememberMe: false }),
    (path) => {
      required(path.email, { message: ValidationMessages.required("Email") });
      email(path.email, { message: ValidationMessages.email });
      required(path.password, {
        message: ValidationMessages.required("Password"),
      });
      minLength(path.password, 8, { message: ValidationMessages.minLength(8) });
    },
    {
      submission: {
        action: async (field) => {
          this.error.set(null);
          try {
            await lastValueFrom(this.authService.login(field().value()));
          } catch (err) {
            this.error.set(
              extractErrorMessage(err, Messages.error.loginFailed),
            );
          }
        },
      },
    },
  );
}
