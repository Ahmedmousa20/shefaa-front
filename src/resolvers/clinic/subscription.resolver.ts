import { Subscription } from '@/models/clinic/subscription';
import { SubscriptionService } from '@/services/clinic/subscription.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';

export const subscriptionResolver: ResolveFn<Subscription | null> = () => {
  const service = inject(SubscriptionService);
  return service.loadCurrent().pipe(catchError(() => of(null)));
};
