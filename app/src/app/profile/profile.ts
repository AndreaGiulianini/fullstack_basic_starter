import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../auth/auth';
import { fieldErrors } from '../forms/api-errors';
import { FieldError } from '../forms/field-error';
import { focusFirstError } from '../forms/focus-first-error';

@Component({
  selector: 'app-profile',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private auth = inject(Auth);

  protected readonly user = this.auth.user;
  protected readonly message = signal('');
  protected readonly error = signal('');

  protected readonly profileForm = form(
    signal({ name: this.user()?.name ?? '', image: this.user()?.image ?? '' }),
    (path) => {
      maxLength(path.name, 100, { message: 'Maximum 100 characters' });
      maxLength(path.image, 2048, { message: 'Maximum 2048 characters' });
      pattern(path.image, /^https?:\/\//, { message: 'Start with http:// or https://' });
    },
    {
      submission: {
        action: async (field) => {
          const { name, image } = field().value();
          this.message.set('');
          this.error.set('');
          try {
            await firstValueFrom(
              this.auth.updateProfile({ name: name || null, image: image || null }),
            );
            this.message.set('Profile updated successfully');
            return;
          } catch (error) {
            const errors = fieldErrors(error, (property) =>
              property === 'Name' ? field.name : field.image,
            );
            if (errors.length === 0) this.error.set('Failed to update the profile, try again');
            return errors;
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );

  protected resendConfirmationEmail(email: string): void {
    this.message.set('');
    this.error.set('');
    this.auth.resendConfirmationEmail(email).subscribe({
      next: () => this.message.set('Email sent: open its link to confirm your address'),
      error: () => this.error.set('Failed to send the email, try again'),
    });
  }
}
