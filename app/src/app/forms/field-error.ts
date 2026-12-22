import { Component, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/**
 * The errors of a form field, once the user has visited it
 */
@Component({
  selector: 'app-field-error',
  host: { role: 'alert' },
  template: `
    @if (field()().touched()) {
      @for (error of field()().errors(); track error.message) {
        <span>{{ error.message }}</span>
      }
    }
  `,
  styles: `
    span {
      display: block;
      margin-top: 0.25rem;
      font-size: 0.875rem;
      color: var(--error);
    }
  `,
})
export class FieldError {
  readonly field = input.required<FieldTree<unknown>>();
}
