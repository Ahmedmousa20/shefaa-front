import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

export interface PrescriptionSettings {
  brandingType: PrescriptionBranding;
}

@Injectable({ providedIn: 'root' })
export class DoctorSettingService {
  private http = inject(HttpClient);
  private url = inject(UrlService).URLS.DOCTOR_SETTINGS;

  getPrescription(): Observable<PrescriptionSettings> {
    return this.http
      .get<ResponseData<PrescriptionSettings>>(`${this.url}/prescription`)
      .pipe(map((response) => unwrapResponse<PrescriptionSettings>(response)));
  }
}
