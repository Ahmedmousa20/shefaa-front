import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { VisitType } from '@/enums/visit-type.enum';
import { PublicBooking, PublicBookingResult } from '@/models/public/public-booking';
import { PublicDoctorProfile } from '@/models/public/public-doctor-profile';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';
import { toTimeSpan } from '@/utils/time';

// What a patient can do without an account
@Injectable({ providedIn: 'root' })
export class PublicService {
  private urlService = inject(UrlService);
  private http = inject(HttpClient);

  getDoctorProfile(slug: string): Observable<PublicDoctorProfile> {
    return this.http
      .get<ResponseData<PublicDoctorProfile>>(`${this.urlService.URLS.PUBLIC_DOCTORS}/${encodeURIComponent(slug)}`)
      .pipe(map((response) => unwrapResponse<PublicDoctorProfile>(response)));
  }

  // Free times of a branch on a day ("yyyy-MM-dd"), as "HH:mm:ss"
  getAvailableSlots(slug: string, branchId: number, date: string, visitType: VisitType): Observable<string[]> {
    return this.http
      .get<ResponseData<string[]>>(`${this.urlService.URLS.PUBLIC_DOCTORS}/${encodeURIComponent(slug)}/slots`, { params: { branchId, date, visitType } })
      .pipe(map((response) => unwrapResponse<string[]>(response).map(toTimeSpan)));
  }

  createBooking(booking: PublicBooking): Observable<PublicBookingResult> {
    return this.http
      .post<ResponseData<PublicBookingResult>>(this.urlService.URLS.PUBLIC_BOOKINGS, booking)
      .pipe(map((response) => unwrapResponse<PublicBookingResult>(response)));
  }
}
