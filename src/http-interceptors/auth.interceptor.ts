import { HttpErrorResponse, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '@/services/auth/auth.service';

const ASSET = /\.(js|css|png|jpg|json|jpeg|svg|ico|woff2?)$/i;
const AUTH_CALL = /\/auth\/(login|login-assistant|login-admin|register|refresh|logout)$/;

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  if (ASSET.test(req.url)) return next(req);

  const authService = inject(AuthService);
  const withToken = () => {
    const token = authService.getToken();
    return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  };

  return next(withToken()).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || AUTH_CALL.test(req.url) || !authService.isLoggedIn()) {
        return throwError(() => error);
      }

      // The access token ended: renew the session once and repeat the request
      return authService.refreshSession().pipe(
        catchError((refreshError: unknown) => {
          // Only a refused token ends the session. A lost connection keeps it.
          if (refreshError instanceof HttpErrorResponse && refreshError.status !== 401) {
            return throwError(() => error);
          }
          authService.endSession();
          return throwError(() => error);
        }),
        switchMap(() => next(withToken()))
      );
    })
  );
};
