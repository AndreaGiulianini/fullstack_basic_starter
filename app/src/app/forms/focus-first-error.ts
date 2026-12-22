import { FieldTree } from '@angular/forms/signals';

/**
 * Moves the focus to the first wrong field, when a form cannot be submitted
 */
export function focusFirstError(form: FieldTree<unknown>): void {
  form().errorSummary()[0]?.fieldTree().focusBoundControl();
}
