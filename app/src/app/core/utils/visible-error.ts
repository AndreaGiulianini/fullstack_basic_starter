import { FieldState } from "@angular/forms/signals";

/**
 * The first error of a form field, once the user has visited it
 */
export function visibleError(
  field: Pick<FieldState<unknown>, "touched" | "errors">,
): string {
  return field.touched() ? (field.errors()[0]?.message ?? "") : "";
}
