import { booleanAttribute, Component, inject, input, signal } from '@angular/core';
import { apply, form, FormField, FormRoot, maxLength, pattern } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../auth/auth';
import { errorMessage } from '../forms/api-errors';
import { focusFirstError } from '../forms/focus-first-error';
import { FormStatus } from '../forms/form-status';
import { nameSchema } from '../forms/schemas';
import { TextField } from '../forms/text-field';
import { EmailConfirmation } from './email-confirmation';

@Component({
  selector: 'app-profile',
  imports: [EmailConfirmation, FormField, FormRoot, FormStatus, TextField],
  templateUrl: './profile.html',
})
export class Profile {
  private auth = inject(Auth);

  /**
   * True after a confirmation link that is no longer valid: the router reads it from the address
   */
  readonly invalidLink = input(false, { transform: booleanAttribute });

  protected readonly user = this.auth.user;
  protected readonly error = signal('');
  protected readonly success = signal('');

  protected readonly profileForm = form(
    signal({ name: this.user()?.name ?? '', image: this.user()?.image ?? '' }),
    (path) => {
      apply(path.name, nameSchema);
      maxLength(path.image, 2048);
      pattern(path.image, /^https?:\/\/./, {
        message: $localize`:@@profile.invalidImage:Enter an address that starts with http:// or https://`,
      });
    },
    {
      name: 'profile',
      submission: {
        action: async (field) => {
          const { name, image } = field().value();
          this.error.set('');
          this.success.set('');
          try {
            await firstValueFrom(this.auth.updateProfile({ name, image: image || null }));
            this.success.set($localize`:@@profile.saved:Profile updated successfully`);
          } catch (error) {
            this.error.set(errorMessage(error));
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );
}
