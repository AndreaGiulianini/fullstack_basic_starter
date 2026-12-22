import { Component, inject, signal } from "@angular/core";
import {
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
  validate,
} from "@angular/forms/signals";
import { RouterLink } from "@angular/router";
import { lastValueFrom } from "rxjs";
import { Messages } from "@core/constants/messages.constants";
import { ValidationMessages } from "@core/constants/validation.constants";
import { AuthService } from "@core/services/auth.service";
import { extractErrorMessage } from "@core/utils/error-message";
import { visibleError } from "@core/utils/visible-error";

@Component({
  selector: "app-register",
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: "./register.component.html",
  styleUrl: "./register.component.scss",
})
export class RegisterComponent {
  private authService = inject(AuthService);
  protected readonly visibleError = visibleError;

  protected readonly error = signal<string | null>(null);

  protected readonly registerForm = form(
    signal({ name: "", email: "", password: "", confirmPassword: "" }),
    (path) => {
      required(path.email, { message: ValidationMessages.required("Email") });
      email(path.email, { message: ValidationMessages.email });
      required(path.password, {
        message: ValidationMessages.required("Password"),
      });
      minLength(path.password, 8, { message: ValidationMessages.minLength(8) });
      validate(path.confirmPassword, ({ value, valueOf }) =>
        value() === valueOf(path.password)
          ? undefined
          : {
              kind: "passwordMismatch",
              message: ValidationMessages.passwordMismatch,
            },
      );
    },
    {
      submission: {
        action: async (field) => {
          const { name, email, password } = field().value();
          this.error.set(null);
          try {
            await lastValueFrom(
              this.authService.register({
                email,
                password,
                name: name || undefined,
              }),
            );
          } catch (err) {
            this.error.set(
              extractErrorMessage(err, Messages.error.registrationFailed),
            );
          }
        },
      },
    },
  );
}
