import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

/**
 * Guard for the pages of the signed-in users: the others log in first, and then come back
 */
export const authGuard: CanActivateFn = (_route, state) =>
  inject(Auth).isAuthenticated() ||
  inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
