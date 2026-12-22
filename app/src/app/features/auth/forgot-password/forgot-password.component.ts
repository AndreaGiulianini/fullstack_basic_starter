import { Component, inject, signal } from "@angular/core";
import {
  email,
  form,
  FormField,
  FormRoot,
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
  selector: "app-forgot-password",
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: "./forgot-password.component.html",
  styleUrl: "./forgot-password.component.scss",
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  protected readonly visibleError = visibleError;

  protected readonly error = signal<string | null>(null);
  protected readonly submitted = signal(false);

  protected readonly forgotForm = form(
    signal({ email: "" }),
    (path) => {
      required(path.email, { message: ValidationMessages.required("Email") });
      email(path.email, { message: ValidationMessages.email });
    },
    {
      submission: {
        action: async (field) => {
          this.error.set(null);
          try {
            await lastValueFrom(
              this.authService.forgotPassword(field().value().email),
            );
            this.submitted.set(true);
          } catch (err) {
            this.error.set(
              extractErrorMessage(err, Messages.error.failedToSendResetEmail),
            );
          }
        },
      },
    },
  );
}
