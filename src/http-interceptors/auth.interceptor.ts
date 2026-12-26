import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { AuthService } from '@/services/auth/auth.service';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  // Skip token injection for asset files
  const isAsset = /\.(js|css|png|jpg|json|jpeg|svg|ico|woff2?)$/i.test(req.url);
  if (isAsset) {
    return next(req);
  }

  const authService = inject(AuthService);

  // Attach JWT token from localStorage
  const token = localStorage.getItem('auth_token');
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(req).pipe(
    catchError((error) => {
      // 401 Unauthorized → redirect to login
      if (error?.status === 401 && !req.url.includes('/login')) {
        authService.logout();
      }
      return throwError(() => error);
    })
  );
};
