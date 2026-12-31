import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { ENDPOINTS } from '@/constants/endpoints';
import { AdminSubscription } from '@/models/admin/admin-subscription';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';

@CastResponseContainer({
  $default: { model: () => AdminSubscription },
  $pagination: { model: () => PaginatedList<AdminSubscription>, shape: { 'list.*': () => AdminSubscription } },
})
@Injectable({ providedIn: 'root' })
export class AdminSubscriptionService extends BaseCrudService<AdminSubscription> {
  override serviceName = 'AdminSubscriptionService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + ENDPOINTS.ADMIN.SUBSCRIPTION;
  }

  activate(id: number, choice: { plan: number; billingCycle: number }): Observable<boolean> {
    return this.http
      .post<ResponseData<boolean>>(`${this.getUrlSegment()}/${id}/activate`, choice)
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  setTrialDays(id: number, days: number): Observable<boolean> {
    return this.http
      .put<ResponseData<boolean>>(`${this.getUrlSegment()}/${id}/trial-days`, { days })
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  // For the doctors who sign up from now on
  setDefaultTrialDays(days: number): Observable<boolean> {
    return this.http
      .put<ResponseData<boolean>>(`${this.getUrlSegment()}/trial-days`, { days })
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  reject(id: number): Observable<boolean> {
    return this.http
      .post<ResponseData<boolean>>(`${this.getUrlSegment()}/${id}/reject`, {})
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  // The image needs the admin's token, so it can't be a plain link
  loadReceipt(id: number): Observable<Blob> {
    return this.http.get(`${this.getUrlSegment()}/${id}/receipt`, { responseType: 'blob' });
  }
}
