import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { DashboardOverview } from '@/models/clinic/dashboard/dashboard-overview';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private urlService = inject(UrlService);
  private http = inject(HttpClient);

  getOverview(): Observable<DashboardOverview> {
    return this.http
      .get<ResponseData<DashboardOverview>>(this.urlService.URLS.DASHBOARD_OVERVIEW)
      .pipe(map((response) => unwrapResponse<DashboardOverview>(response)));
  }
}
