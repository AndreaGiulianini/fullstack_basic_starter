import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { Auth } from './auth';

/**
 * Sends the user to the login page when the session has ended on the server
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);

  return next(req).pipe(
    tap({
      error: (error: HttpErrorResponse) => {
        // Signed out, a 401 is an expected answer (wrong password, no session yet). It is also the
        // one of Identity to a confirmation link that has expired
        const isExpected = !auth.isAuthenticated() || req.url.endsWith('/confirmEmail');

        if (error.status === 401 && !isExpected) {
          auth.endSession();
          router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
        }
      },
    }),
  );
};
