import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, map, Observable, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { AuthApiService } from '../api/auth-api.service';
import { AuthStateService } from '../state/auth-state.service';
import { NotificationService } from '../state/notification.service';
import { NotificationType } from '../models/notification.model';

const WHITELIST_ENDPOINTS: string[] = ['/auth/login', '/auth/refresh'];
const SHOW_TOKEN_NOTIFICATION: boolean = true;

// refreshing state to track is refreshing token in progress
let refreshing$: Observable<string> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authApiSvc = inject(AuthApiService);
  const authState = inject(AuthStateService);
  const router = inject(Router);
  const notification = inject(NotificationService);
  const token = authState.token();

  // check token and whitelisted endpoint
  if (!token || WHITELIST_ENDPOINTS.some((path) => req.url.includes(path))) {
    return next(req);
  }

  // add jwt token
  return next(addJWT(req, token)).pipe(
    catchError((err: unknown) => {
      // handle general error and http status other than 401
      if (!(err instanceof HttpErrorResponse) || err.status !== 401) {
        return throwError(() => err);
      } else {
        // refresh JWT if status 401
        return refreshJWT(authState, authApiSvc, router, notification).pipe(
          // retry http call after refresh token
          switchMap((newToken) => next(addJWT(req, newToken))
        ))
      }
    }),
  );
};

function addJWT(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });
}

function refreshJWT(authState: AuthStateService, authApiSvc: AuthApiService, router: Router, notification: NotificationService): Observable<string> {
  if (refreshing$ !== null) {
    return refreshing$;
  }

  showNotif(notification, 'warning', 'Access token expired. Refreshing token...');
  
  refreshing$ = authApiSvc.refreshToken(authState.refreshToken() ?? '').pipe(
    // update auth state tokens
    tap((res) => {
      authState.updateTokens(res.accessToken, res.refreshToken);
      showNotif(notification, 'success', 'Token refreshed. Retrying your requests.');
    }),
    // return accessToken only
    map((res) => res.accessToken),
    catchError((err: unknown) => {
      // Force logout user
      showNotif(notification, 'danger', 'Session expired. Please log in again.');
      authState.logout();
      void router.navigate(['/login']);
      return throwError(() => err);
    }),
    finalize(() => (refreshing$ = null)), // reset refreshing state
    shareReplay(1), // share replay for pending http calls
  );

  return refreshing$;
}

// dev only, only used to showcase refresh token mechanism
function showNotif(notification: NotificationService, type: NotificationType, message: string) {
  SHOW_TOKEN_NOTIFICATION ? notification.show(type, message) : null;
}
