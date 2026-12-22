import { Component, computed, ElementRef, input, model, output, viewChild } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';

/**
 * A text input with its label and its errors, which appear once the user has visited it
 */
@Component({
  selector: 'app-text-field',
  templateUrl: './text-field.html',
  styleUrl: './text-field.scss',
})
export class TextField implements FormValueControl<string> {
  readonly label = input.required<string>();
  readonly type = input('text');
  readonly autocomplete = input('');

  // The state of the field: the [formField] directive keeps it up to date
  readonly value = model('');
  readonly touch = output<void>();
  readonly name = input('');
  readonly required = input(false);
  readonly maxLength = input<number>();
  readonly touched = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);

  protected readonly shownErrors = computed(() => (this.touched() ? this.errors() : []));

  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  focus(): void {
    this.input().nativeElement.focus();
  }
}
