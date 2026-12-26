import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { CastResponseContainer } from 'cast-response';
import { Subscription } from '@/models/clinic/subscription';
import { Observable, map } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => Subscription,
  },
})
@Injectable({ providedIn: 'root' })
export class SubscriptionService extends BaseCrudService<Subscription> {
  override serviceName = 'SubscriptionService';

  override getUrlSegment(): string {
    return this.urlService.URLS.SUBSCRIPTIONS;
  }

  loadCurrent(): Observable<Subscription> {
    return this.http
      .get<any>(this.getUrlSegment() + '/current', { withCredentials: true })
      .pipe(map((response: any) => response.data as Subscription));
  }
}
