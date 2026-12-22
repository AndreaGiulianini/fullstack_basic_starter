import { Component, input } from '@angular/core';

/**
 * Tells how a form went
 *
 * The two elements are always in the page, because the screen readers announce what changes inside
 */
@Component({
  selector: 'app-form-status',
  template: `
    <p class="error" role="alert">{{ error() }}</p>
    <p class="success" role="status">{{ success() }}</p>
  `,
  styles: `
    p {
      margin: 0;

      &:not(:empty) {
        margin-bottom: 1rem;
        padding: 0.75rem;
        border: 1px solid;
        border-radius: 4px;
      }
    }

    .error {
      background: var(--error-background);
      color: var(--error);
    }

    .success {
      background: var(--success-background);
      color: var(--success);
    }
  `,
})
export class FormStatus {
  readonly error = input('');
  readonly success = input('');
}
