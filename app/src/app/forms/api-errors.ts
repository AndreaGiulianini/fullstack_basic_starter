import { HttpErrorResponse } from '@angular/common/http';

/**
 * The body of the errors of the API (RFC 9457)
 */
interface ProblemDetails {
  detail?: string;
  errors?: Record<string, string[]>;
}

export const TOO_MANY_ATTEMPTS = $localize`:@@form.tooManyAttempts:Too many attempts: try again in a few minutes`;

export function problemOf(error: unknown): ProblemDetails {
  return (error instanceof HttpErrorResponse && error.error) || {};
}

/**
 * The message for the errors that a form has no message of its own for
 */
export function errorMessage(error: unknown): string {
  return error instanceof HttpErrorResponse && error.status === 429
    ? TOO_MANY_ATTEMPTS
    : $localize`:@@form.failed:Something went wrong, try again`;
}
