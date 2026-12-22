import { HttpInterceptorFn } from '@angular/common/http';

const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Stops the requests that take too long, except the ones that set a timeout of their own
 */
export const timeoutInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ timeout: req.timeout ?? DEFAULT_TIMEOUT_MS }));
