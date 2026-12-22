import { HttpClient } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, Observable, of, tap } from "rxjs";
import { ApiResponse } from "@core/models/api.models";
import {
  AuthData,
  LoginRequest,
  RegisterRequest,
} from "@core/models/auth.models";
import { environment } from "@env/environment";

@Injectable({ providedIn: "root" })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // Signal for reactive state management
  private authData = signal<AuthData | null>(null);

  // Computed signals
  readonly user = computed(() => this.authData()?.user ?? null);
  readonly session = computed(() => this.authData()?.session ?? null);
  readonly isAuthenticated = computed(() => this.authData() !== null);

  private readonly apiUrl = `${environment.apiUrl}/auth`;

  register(request: RegisterRequest): Observable<ApiResponse<AuthData>> {
    return this.http
      .post<ApiResponse<AuthData>>(`${this.apiUrl}/sign-up/email`, request)
      .pipe(tap((response) => this.setAuthState(response.data)));
  }

  login(request: LoginRequest): Observable<ApiResponse<AuthData>> {
    return this.http
      .post<ApiResponse<AuthData>>(`${this.apiUrl}/sign-in/email`, request)
      .pipe(tap((response) => this.setAuthState(response.data)));
  }

  logout(): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/sign-out`, {}).pipe(
      catchError(() => of(null)),
      tap(() => this.clearAuthState()),
    );
  }

  getSession(): Observable<ApiResponse<AuthData> | null> {
    return this.http
      .get<ApiResponse<AuthData>>(`${this.apiUrl}/get-session`)
      .pipe(
        tap((response) => this.authData.set(response.data)),
        catchError(() => {
          // No valid session: the user is simply signed out
          this.authData.set(null);
          return of(null);
        }),
      );
  }

  forgotPassword(email: string): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/forgot-password`, {
      email,
    });
  }

  resetPassword(
    token: string,
    newPassword: string,
  ): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/reset-password`, {
      token,
      newPassword,
    });
  }

  private setAuthState(data: AuthData): void {
    this.authData.set(data);
    this.router.navigate(["/home"]);
  }

  private clearAuthState(): void {
    this.authData.set(null);
    this.router.navigate(["/login"]);
  }

  handleUnauthorized(): void {
    this.clearAuthState();
  }
}
