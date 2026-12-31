import { inject, Injectable, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, finalize, map, Observable, shareReplay, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { HumanCheckService } from '@/services/public/human-check.service';
import { UrlService } from '@/services/url.service';
import { ENDPOINTS } from '@/constants/endpoints';
import { UserRole } from '@/enums/user-role.enum';
import { RegisterModel } from '@/models/auth/register-model';
import { TokenModel } from '@/models/auth/token-model';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';

export interface AuthUser {
  doctorId: number;
  displayName: string;
  slug: string;
  role: UserRole;
  specialtyName?: string;
  specialtyNameAr?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private urlService = inject(UrlService);
  private injector = inject(Injector);

  private userSubject = new BehaviorSubject<AuthUser | null>(this.loadUserFromStorage());
  user$ = this.userSubject.asObservable();
  private refresh$?: Observable<TokenModel>;

  private get baseUrl(): string {
    return this.urlService.URLS.MAIN_URL;
  }

  login(credentials: { email: string; password: string }): Observable<TokenModel> {
    return this.http
      .post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.LOGIN}`, credentials)
      .pipe(map((response) => unwrapResponse<TokenModel>(response)));
  }

  loginAssistant(credentials: { email: string; password: string }): Observable<TokenModel> {
    return this.http
      .post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.LOGIN_ASSISTANT}`, credentials)
      .pipe(map((response) => unwrapResponse<TokenModel>(response)));
  }

  loginAdmin(credentials: { email: string; password: string }): Observable<TokenModel> {
    return this.http
      .post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.LOGIN_ADMIN}`, credentials)
      .pipe(map((response) => unwrapResponse<TokenModel>(response)));
  }

  register(payload: RegisterModel): Observable<TokenModel> {
    // Asked for here and not in a field, because this service is used before the address of the API is known
    return this.injector
      .get(HumanCheckService)
      .send((headers) => this.http.post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.REGISTER}`, payload, { headers }))
      .pipe(map((response) => unwrapResponse<TokenModel>(response)));
  }

  // True when nobody uses this link yet
  checkSlug(slug: string): Observable<boolean> {
    return this.http
      .get<ResponseData<boolean>>(`${this.baseUrl}${ENDPOINTS.AUTH.CHECK_SLUG}/${encodeURIComponent(slug)}`)
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  saveSession(session: TokenModel): void {
    const user: AuthUser = {
      doctorId: session.doctorId,
      displayName: session.displayName,
      slug: session.slug,
      role: session.role,
      specialtyName: session.specialtyName,
      specialtyNameAr: session.specialtyNameAr,
    };
    localStorage.setItem('auth_token', session.token);
    if (session.refreshToken) localStorage.setItem('auth_refresh_token', session.refreshToken);
    else localStorage.removeItem('auth_refresh_token');
    localStorage.setItem('auth_user', JSON.stringify(user));
    this.userSubject.next(user);
  }

  // Every other device has to sign in again
  changePassword(payload: { currentPassword: string; newPassword: string }): Observable<TokenModel> {
    return this.http
      .put<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.PASSWORD}`, payload)
      .pipe(map((response) => unwrapResponse<TokenModel>(response)), tap((session) => this.saveSession(session)));
  }

  // Keeps the name, specialty and link on screen the same as the saved ones
  updateUser(changes: Partial<AuthUser>): void {
    const user = this.userSubject.value;
    if (!user) return;
    const updated = { ...user, ...changes };
    localStorage.setItem('auth_user', JSON.stringify(updated));
    this.userSubject.next(updated);
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  isAdmin(): boolean {
    return this.isLoggedIn() && this.userSubject.value?.role === UserRole.Admin;
  }

  isDoctor(): boolean {
    return this.isLoggedIn() && this.userSubject.value?.role === UserRole.Doctor;
  }

  getUser(): BehaviorSubject<AuthUser | null> {
    return this.userSubject;
  }

  // A refresh token works once, so requests that fail together share one renewal
  refreshSession(): Observable<TokenModel> {
    const refreshToken = localStorage.getItem('auth_refresh_token');
    if (!refreshToken) return throwError(() => new Error('No refresh token'));

    this.refresh$ ??= this.http
      .post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.REFRESH}`, { refreshToken })
      .pipe(
        map((response) => unwrapResponse<TokenModel>(response)),
        tap((session) => this.saveSession(session)),
        finalize(() => (this.refresh$ = undefined)),
        shareReplay(1)
      );
    return this.refresh$;
  }

  logout(): void {
    const refreshToken = localStorage.getItem('auth_refresh_token');
    if (refreshToken) {
      this.http.post(`${this.baseUrl}${ENDPOINTS.AUTH.LOGOUT}`, { refreshToken }).subscribe({ error: () => {} });
    }
    this.endSession();
  }

  endSession(): void {
    const loginUrl = this.isAdmin() ? '/admin/login' : '/login';
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_refresh_token');
    localStorage.removeItem('auth_user');
    this.userSubject.next(null);
    this.router.navigate([loginUrl]);
  }

  private loadUserFromStorage(): AuthUser | null {
    try {
      const stored = localStorage.getItem('auth_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }
}
