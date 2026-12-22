import { HttpErrorResponse } from '@angular/common/http';
import { FieldTree, ValidationError } from '@angular/forms/signals';

/**
 * The body of the errors of the API (RFC 9457)
 */
interface ProblemDetails {
  detail?: string;
  errors?: Record<string, string[]>;
}

export function problemOf(error: unknown): ProblemDetails {
  return (error instanceof HttpErrorResponse && error.error) || {};
}

/**
 * The validation errors of the API, ready to be returned by the action of a form
 *
 * The API names them after a property or, for the accounts, after the rule that failed
 * (PasswordTooShort): `fieldOf` tells which field shows them, if there is one
 */
export function fieldErrors(
  error: unknown,
  fieldOf: (name: string) => FieldTree<unknown> | undefined,
): ValidationError.WithFieldTree[] {
  return Object.entries(problemOf(error).errors ?? {}).flatMap(([name, messages]) => {
    const fieldTree = fieldOf(name);

    return fieldTree ? messages.map((message) => ({ kind: name, message, fieldTree })) : [];
  });
}
