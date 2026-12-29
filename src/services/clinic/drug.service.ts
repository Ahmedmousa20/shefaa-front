import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ENDPOINTS } from '@/constants/endpoints';
import { Drug } from '@/models/clinic/drug';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

@Injectable({ providedIn: 'root' })
export class DrugService {
  private http = inject(HttpClient);
  private url = inject(UrlService).URLS.MAIN_URL + ENDPOINTS.DRUG;

  // Suggestions while the doctor types, the doctor's own drugs first
  search(text: string): Observable<Drug[]> {
    return this.http
      .get<ResponseData<Drug[]>>(`${this.url}/search`, { params: { q: text }, headers: { 'X-Skip-Loading': 'true' } })
      .pipe(map((response) => unwrapResponse<Drug[]>(response)));
  }
}
