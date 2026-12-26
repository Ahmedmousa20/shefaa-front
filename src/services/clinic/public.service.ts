import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { UrlService } from '@/services/url.service';
import { SingleResponseData } from '@/models/shared/response/single-response-data';
import { PublicDoctorProfile, PublicBranch } from '@/models/public/public-doctor-profile';
import { PublicBooking } from '@/models/public/public-booking';
import { Appointment } from '@/models/clinic/appointment';

@Injectable({ providedIn: 'root' })
export class PublicService {
  private urlService = inject(UrlService);
  private http = inject(HttpClient);

  getDoctorProfile(slug: string): Observable<PublicDoctorProfile> {
    return this.http.get<SingleResponseData<PublicDoctorProfile>>(this.urlService.URLS['PUBLIC_DOCTORS'] + '/' + slug)
      .pipe(map((r) => r.data));
  }

  // The branches come with the profile: the API has no end point of their own
  getDoctorBranches(slug: string): Observable<PublicBranch[]> {
    return this.getDoctorProfile(slug).pipe(map((profile) => profile.branches));
  }

  // Returns times such as "05:00 PM"
  getAvailableSlots(slug: string, branchId: number, date: string): Observable<string[]> {
    return this.http.get<SingleResponseData<string[]>>(
      this.urlService.URLS['PUBLIC_DOCTORS'] + '/' + slug + '/slots',
      { params: { branchId: branchId.toString(), date } }
    ).pipe(map((r) => r.data));
  }

  createBooking(data: PublicBooking): Observable<Appointment> {
    return this.http.post<SingleResponseData<Appointment>>(this.urlService.URLS['PUBLIC_BOOKINGS'], data)
      .pipe(map((r) => r.data));
  }
}
