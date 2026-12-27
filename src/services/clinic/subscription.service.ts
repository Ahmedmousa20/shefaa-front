import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { CastResponseContainer } from 'cast-response';
import { Subscription } from '@/models/clinic/subscription';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { PlanLimitsUsage } from '@/models/clinic/plan-limits-usage';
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

  loadUsage(): Observable<PlanLimitsUsage> {
    return this.http
      .get<{ data: PlanLimitsUsage }>(this.getUrlSegment() + '/plan-limits')
      .pipe(map((response) => response.data));
  }

  loadPlans(): Observable<SubscriptionPlanInfo[]> {
    return this.http
      .get<{ data: SubscriptionPlanInfo[] }>(this.getUrlSegment() + '/plans')
      .pipe(map((response) => response.data));
  }

  loadCurrent(): Observable<Subscription> {
    return this.http
      .get<any>(this.getUrlSegment() + '/current', { withCredentials: true })
      .pipe(map((response: any) => response.data as Subscription));
  }
}
