import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpErrorResponse,
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from '../services/auth-store.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);

  const authEndpoints = ['/auth/login', '/auth/register'];
  const isAuthEndpoint = authEndpoints.some((ep) => req.url.includes(ep));

  const token = authStore.accessToken();

  if (!isAuthEndpoint && token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthEndpoint) {
        authStore.logout();
      }
      return throwError(() => error);
    })
  );
};
