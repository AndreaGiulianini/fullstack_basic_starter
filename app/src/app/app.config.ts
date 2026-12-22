import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, TitleStrategy, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { Auth } from './auth/auth';
import { authInterceptor } from './auth/auth-interceptor';
import { SiteTitleStrategy } from './site-title-strategy';
import { timeoutInterceptor } from './timeout-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useClass: SiteTitleStrategy },
    provideHttpClient(withInterceptors([timeoutInterceptor, authInterceptor])),
    // The header and the route guards need to know who is signed in, so the session is loaded
    // before the first page
    provideAppInitializer(() => inject(Auth).restoreSession()),
  ],
};
