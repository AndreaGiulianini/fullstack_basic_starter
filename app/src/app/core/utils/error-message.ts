import { HttpErrorResponse } from "@angular/common/http";
import { ApiErrorResponse } from "@core/models/api.models";

/**
 * The reason the API gave for refusing a request, or the fallback when it gave none
 */
export function extractErrorMessage(error: unknown, fallback: string): string {
  const body: ApiErrorResponse | null =
    error instanceof HttpErrorResponse ? error.error : null;
  const details = body?.error?.details ?? [];

  if (details.length > 0) {
    return details.map((detail) => detail.message).join(". ");
  }

  return body?.error?.message ?? fallback;
}
