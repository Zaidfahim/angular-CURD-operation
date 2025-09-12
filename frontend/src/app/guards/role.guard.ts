import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../features/accessories/services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const roles = (route.data?.['roles'] as string[]) ?? [];
  if (!roles.length || auth.hasAnyRole(roles)) return true;

  router.navigateByUrl('/');
  return false;
};
