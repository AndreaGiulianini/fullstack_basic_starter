import { inject } from '@angular/core';
import { RedirectFunction, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Auth } from './auth';

/**
 * Confirms the address of the user, then opens the profile. When the link is no longer valid, the
 * profile lets the user ask for another one
 */
export const confirmEmail: RedirectFunction = ({ queryParams }) => {
  const router = inject(Router);

  return inject(Auth)
    .confirmEmail(queryParams)
    .pipe(
      map(() => router.createUrlTree(['/profile'])),
      catchError(() =>
        of(router.createUrlTree(['/profile'], { queryParams: { invalidLink: true } })),
      ),
    );
};
