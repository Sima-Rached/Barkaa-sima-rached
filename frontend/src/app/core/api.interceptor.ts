import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiErrorService } from './api-error.service';
import { AuthService } from './auth.service';

export const SUPPRESS_GLOBAL_ERROR = new HttpContextToken(() => false);

export const apiInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const apiErrors = inject(ApiErrorService);
  const token = auth.getAccessToken();
  const authorizedRequest =
    token && request.url.startsWith('/api/')
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && !request.context.get(SUPPRESS_GLOBAL_ERROR)) {
        apiErrors.report(error);
      }
      return throwError(() => error);
    }),
  );
};
