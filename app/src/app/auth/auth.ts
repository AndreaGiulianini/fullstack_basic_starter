import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { catchError, Observable, of, switchMap, tap } from 'rxjs';
import { User, UserProfile } from './user';

const AUTH_URL = '/api/v1/auth';
const CURRENT_USER_URL = '/api/v1/users/me';

/**
 * The signed-in user, and the requests about the account
 *
 * The session is in an HttpOnly cookie, which the browser sends with every request
 */
@Service()
export class Auth {
  private http = inject(HttpClient);

  private currentUser = signal<User | null>(null);

  readonly user = this.currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  /**
   * Finds out who is signed in, when the application starts
   */
  restoreSession(): Observable<User | null> {
    // Without a session, or without an answer, the user is simply signed out
    return this.loadUser().pipe(catchError(() => of(null)));
  }

  register(email: string, password: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/register`, { email, password });
  }

  login(email: string, password: string, rememberMe: boolean): Observable<User> {
    // A session cookie only lasts until the browser is closed
    const cookies = rememberMe ? 'useCookies' : 'useSessionCookies';

    return this.http
      .post<void>(`${AUTH_URL}/login?${cookies}=true`, { email, password })
      .pipe(switchMap(() => this.loadUser()));
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${AUTH_URL}/logout`, {})
      .pipe(tap(() => this.currentUser.set(null)));
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/forgotPassword`, { email });
  }

  resetPassword(email: string, resetCode: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/resetPassword`, { email, resetCode, newPassword });
  }

  resendConfirmationEmail(email: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/resendConfirmationEmail`, { email });
  }

  updateProfile(profile: UserProfile): Observable<User> {
    return this.http
      .put<User>(CURRENT_USER_URL, profile)
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  /**
   * Forgets the user of a session that has ended on the server
   */
  endSession(): void {
    this.currentUser.set(null);
  }

  private loadUser(): Observable<User> {
    return this.http.get<User>(CURRENT_USER_URL).pipe(tap((user) => this.currentUser.set(user)));
  }
}
