import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { UrlService } from '@/services/url.service';
import { DashboardOverview } from '@/models/clinic/dashboard/dashboard-overview';
import { BookingTrend } from '@/models/clinic/dashboard/booking-trend';
import { SingleResponseData } from '@/models/shared/response/single-response-data';
import { ListResponseData } from '@/models/shared/response/list-response-data';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private urlService = inject(UrlService);
  private http = inject(HttpClient);

  getOverview(): Observable<DashboardOverview> {
    return this.http.get<SingleResponseData<DashboardOverview>>(
      this.urlService.URLS['DASHBOARD_OVERVIEW'], { withCredentials: true }
    ).pipe(map((r) => r.data));
  }

  getBookingTrend(days: number = 14): Observable<BookingTrend[]> {
    return this.http.get<ListResponseData<BookingTrend>>(
      this.urlService.URLS['DASHBOARD_BOOKING_TREND'],
      { params: { days: days.toString() }, withCredentials: true }
    ).pipe(map((r) => r.data as BookingTrend[]));
  }
}
