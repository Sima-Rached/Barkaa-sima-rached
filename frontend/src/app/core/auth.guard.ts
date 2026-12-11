import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import type { User } from './models';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: router.url } });
};

/** Autorise uniquement les rôles donnés ; sinon renvoie vers /login ou /account. */
export function roleGuard(...roles: User['role'][]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isAuthenticated()) {
      return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
    }
    const role = auth.user()?.role;
    return role && roles.includes(role) ? true : router.createUrlTree(['/account']);
  };
}

export const customerGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: router.url } });
  }
  const user = auth.user();
  return !user || user.role === 'CUSTOMER' ? true : router.createUrlTree(['/account']);
};
