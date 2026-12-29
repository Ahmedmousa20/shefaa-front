import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { CastResponseContainer } from 'cast-response';
import { Subscription } from '@/models/clinic/subscription';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { PlanLimitsUsage } from '@/models/clinic/plan-limits-usage';
import { PaymentAccount, PaymentRequest } from '@/models/clinic/payment-account';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';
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

  loadPaymentAccounts(): Observable<PaymentAccount[]> {
    return this.http
      .get<ResponseData<PaymentAccount[]>>(this.getUrlSegment() + '/payment-accounts')
      .pipe(map((response) => unwrapResponse<PaymentAccount[]>(response)));
  }

  // The plan changes only after the team reviews the receipt
  sendReceipt(file: File, request: PaymentRequest): Observable<boolean> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('plan', String(request.plan));
    formData.append('billingCycle', String(request.billingCycle));
    formData.append('paymentMethod', request.paymentMethod);
    return this.http
      .post<ResponseData<boolean>>(this.getUrlSegment() + '/upload-receipt', formData)
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  loadCurrent(): Observable<Subscription> {
    return this.http
      .get<any>(this.getUrlSegment() + '/current', { withCredentials: true })
      .pipe(map((response: any) => response.data as Subscription));
  }
}
