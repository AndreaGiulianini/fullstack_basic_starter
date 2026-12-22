import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Params } from '@angular/router';
import { catchError, Observable, of, switchMap, tap } from 'rxjs';
import { Credentials, NewUser, User, UserProfile } from './user';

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

  /**
   * Creates an account and signs in. Identity only wants the email and the password: the name is
   * saved in the profile
   */
  register({ name, email, password }: NewUser): Observable<User> {
    return this.http.post<void>(`${AUTH_URL}/register`, { email, password }).pipe(
      switchMap(() => this.startSession({ email, password, rememberMe: false, code: '' })),
      // The account exists even without its name, which the user can write again in the profile
      switchMap(() =>
        this.updateProfile({ name, image: null }).pipe(catchError(() => this.loadUser())),
      ),
    );
  }

  login(credentials: Credentials): Observable<User> {
    return this.startSession(credentials).pipe(switchMap(() => this.loadUser()));
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${AUTH_URL}/logout`, {})
      .pipe(tap(() => this.currentUser.set(null)));
  }

  /**
   * Confirms the address with the parameters of the link in the email
   */
  confirmEmail(params: Params): Observable<User | null> {
    return this.http
      .get(`${AUTH_URL}/confirmEmail`, { params, responseType: 'text' })
      .pipe(switchMap(() => this.restoreSession()));
  }

  resendConfirmationEmail(email: string): Observable<User | null> {
    // The address may be already confirmed, for example on the phone: the user is loaded again
    return this.http
      .post<void>(`${AUTH_URL}/resendConfirmationEmail`, { email })
      .pipe(switchMap(() => this.restoreSession()));
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/forgotPassword`, { email });
  }

  resetPassword(email: string, resetCode: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/resetPassword`, { email, resetCode, newPassword });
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

  private startSession({ email, password, rememberMe, code }: Credentials): Observable<void> {
    // A session cookie only lasts until the browser is closed
    const cookies = rememberMe ? 'useCookies' : 'useSessionCookies';
    // The apps show the 6 digits of their codes in two groups. The recovery codes are longer
    const digits = code.replace(/[\s-]/g, '');
    const twoFactor = /^\d{6}$/.test(digits)
      ? { twoFactorCode: digits }
      : { twoFactorRecoveryCode: code.trim() };

    return this.http.post<void>(`${AUTH_URL}/login?${cookies}=true`, {
      email,
      password,
      ...twoFactor,
    });
  }

  private loadUser(): Observable<User> {
    return this.http.get<User>(CURRENT_USER_URL).pipe(tap((user) => this.currentUser.set(user)));
  }
}
