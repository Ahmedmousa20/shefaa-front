import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { Router } from '@angular/router';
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
  // Not part of the login answer yet, so it stays empty
  specialtyName?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private urlService = inject(UrlService);

  private userSubject = new BehaviorSubject<AuthUser | null>(this.loadUserFromStorage());
  user$ = this.userSubject.asObservable();

  private get baseUrl(): string {
    return this.urlService.URLS.MAIN_URL;
  }

  login(credentials: { email: string; password: string }): Observable<TokenModel> {
    return this.http
      .post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.LOGIN}`, credentials)
      .pipe(map((response) => unwrapResponse<TokenModel>(response)));
  }

  loginAdmin(credentials: { email: string; password: string }): Observable<TokenModel> {
    return this.http
      .post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.LOGIN_ADMIN}`, credentials)
      .pipe(map((response) => unwrapResponse<TokenModel>(response)));
  }

  register(payload: RegisterModel): Observable<TokenModel> {
    return this.http
      .post<ResponseData<TokenModel>>(`${this.baseUrl}${ENDPOINTS.AUTH.REGISTER}`, payload)
      .pipe(map((response) => unwrapResponse<TokenModel>(response)));
  }

  checkSlug(slug: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${ENDPOINTS.AUTH.CHECK_SLUG}/${slug}`);
  }

  saveSession(session: TokenModel): void {
    const user: AuthUser = {
      doctorId: session.doctorId,
      displayName: session.displayName,
      slug: session.slug,
      role: session.role,
    };
    localStorage.setItem('auth_token', session.token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    this.userSubject.next(user);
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

  getUser(): BehaviorSubject<AuthUser | null> {
    return this.userSubject;
  }

  logout(): void {
    const loginUrl = this.isAdmin() ? '/admin/login' : '/login';
    localStorage.removeItem('auth_token');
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
