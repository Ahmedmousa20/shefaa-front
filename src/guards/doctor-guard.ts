import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@/services/auth/auth.service';

// Pages an assistant can't open. The API refuses their data too.
export const doctorGuard: CanActivateFn = () =>
  inject(AuthService).isDoctor() || inject(Router).createUrlTree(['/dashboard/queue']);
