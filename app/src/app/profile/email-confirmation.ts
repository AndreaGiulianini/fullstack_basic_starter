import { Component, inject, input, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Auth } from '../auth/auth';
import { errorMessage } from '../forms/api-errors';
import { FormStatus } from '../forms/form-status';

/**
 * Tells that the address of the user is not confirmed yet, or that the link is no longer valid, and
 * sends another one
 */
@Component({
  selector: 'app-email-confirmation',
  imports: [FormStatus],
  template: `
    @if (invalidLink()) {
      <p i18n="@@profile.invalidLink">The link to confirm {{ email() }} is no longer valid.</p>
    } @else {
      <p i18n="@@profile.unconfirmed">Your address {{ email() }} is not confirmed yet.</p>
    }
    <app-form-status [error]="error()" [success]="success()" />
    <button type="button" class="btn-secondary" [disabled]="isSending()" (click)="resend()">
      <ng-container i18n="@@profile.resend">Send the email again</ng-container>
    </button>
  `,
  styles: `
    :host {
      display: block;
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: var(--background);
      border-radius: 8px;
    }

    p {
      margin: 0 0 1rem;
      overflow-wrap: anywhere;
    }
  `,
})
export class EmailConfirmation {
  private auth = inject(Auth);

  readonly email = input.required<string>();
  readonly invalidLink = input(false);

  protected readonly isSending = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');

  protected resend(): void {
    this.isSending.set(true);
    this.error.set('');
    this.success.set('');
    this.auth
      .resendConfirmationEmail(this.email())
      .pipe(finalize(() => this.isSending.set(false)))
      .subscribe({
        next: () =>
          this.success.set(
            $localize`:@@profile.resent:Email sent: open its link to confirm your address`,
          ),
        error: (error) => this.error.set(errorMessage(error)),
      });
  }
}
