import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { PublicPatientRecord } from '@/models/clinic/public-patient-record';
import { ResponseData } from '@/models/shared/response/response-data';
import { PublicUrlService } from '@/services/shared/public-url.service';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

// The link inside the QR code of a patient
@Injectable({ providedIn: 'root' })
export class PatientLinkService {
  private http = inject(HttpClient);
  private publicUrl = inject(PublicUrlService);
  private mainUrl = inject(UrlService).URLS.MAIN_URL;

  // The whole address, as the QR code holds it
  getLink(patientId: number): Observable<string> {
    return this.toLink(this.http.get<ResponseData<string>>(this.accessLink(patientId)));
  }

  // The codes printed before stop working
  regenerate(patientId: number): Observable<string> {
    return this.toLink(this.http.post<ResponseData<string>>(`${this.accessLink(patientId)}/regenerate`, null));
  }

  open(token: string): Observable<PublicPatientRecord> {
    return this.http
      .get<ResponseData<PublicPatientRecord>>(`${this.mainUrl}public/patient-records/${encodeURIComponent(token)}`)
      .pipe(map((response) => unwrapResponse<PublicPatientRecord>(response)));
  }

  private accessLink(patientId: number): string {
    return `${this.mainUrl}patients/${patientId}/access-link`;
  }

  private toLink(response$: Observable<ResponseData<string>>): Observable<string> {
    return response$.pipe(map((response) => this.publicUrl.recordUrl(unwrapResponse<string>(response))));
  }
}
