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
import { UserService } from "@core/services/user.service";
import { extractErrorMessage } from "@core/utils/error-message";
import { visibleError } from "@core/utils/visible-error";
import { HeaderComponent } from "@shared/header/header.component";

@Component({
  selector: "app-user",
  imports: [FormField, FormRoot, HeaderComponent, RouterLink],
  templateUrl: "./user.component.html",
  styleUrl: "./user.component.scss",
})
export class UserComponent {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  protected readonly visibleError = visibleError;

  protected readonly successMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  // authGuard only lets signed-in users in, so the user is already there
  private readonly user = this.authService.user()!;

  protected readonly profileForm = form(
    signal({
      name: this.user.name ?? "",
      email: this.user.email,
      image: this.user.image ?? "",
    }),
    (path) => {
      required(path.email, { message: ValidationMessages.required("Email") });
      email(path.email, { message: ValidationMessages.email });
    },
    {
      submission: {
        action: async (field) => {
          this.successMessage.set(null);
          this.errorMessage.set(null);
          try {
            await lastValueFrom(
              this.userService.update(this.user.id, field().value()),
            );
            await lastValueFrom(this.authService.getSession());
            this.successMessage.set(Messages.success.profileUpdated);
          } catch (err) {
            this.errorMessage.set(
              extractErrorMessage(err, Messages.error.failedToUpdateProfile),
            );
          }
        },
      },
    },
  );
}
