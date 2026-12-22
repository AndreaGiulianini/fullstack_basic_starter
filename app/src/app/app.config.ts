import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { Auth } from './auth/auth';
import { authInterceptor } from './auth/auth-interceptor';
import { timeoutInterceptor } from './timeout-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([timeoutInterceptor, authInterceptor])),
    // The route guards need to know who is signed in, so the session is loaded before the first page
    provideAppInitializer(() => inject(Auth).restoreSession()),
  ],
};
