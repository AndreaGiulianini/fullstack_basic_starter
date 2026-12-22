import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from "@angular/core";
import { provideRouter, withComponentInputBinding } from "@angular/router";
import { provideHttpClient, withInterceptors } from "@angular/common/http";

import { routes } from "./app.routes";
import { authInterceptor } from "@core/interceptors/auth.interceptor";
import { timeoutInterceptor } from "@core/interceptors/timeout.interceptor";
import { AuthService } from "@core/services/auth.service";

/**
 * Angular 22 application configuration
 * - Zoneless change detection is now default (no need to explicitly configure)
 * - Standalone components by default
 * - Signal-based reactivity
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([timeoutInterceptor, authInterceptor])),
    // The route guards read the session synchronously, so it is loaded before the first navigation
    provideAppInitializer(() => inject(AuthService).getSession()),
  ],
};
