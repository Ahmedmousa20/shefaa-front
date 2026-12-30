import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { MedicalDocument, SaveMedicalDocument } from '@/models/clinic/medical-document';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

// The lab results, scans and other papers of the patients
@Injectable({ providedIn: 'root' })
export class MedicalDocumentService {
  private http = inject(HttpClient);
  private url = inject(UrlService).URLS.MAIN_URL + 'medical-documents';

  // Newest first
  getByPatient(patientId: number): Observable<MedicalDocument[]> {
    return this.http
      .get<ResponseData<MedicalDocument[]>>(`${this.url}/by-patient/${patientId}`)
      .pipe(map((response) => unwrapResponse<MedicalDocument[]>(response)));
  }

  add(document: SaveMedicalDocument): Observable<unknown> {
    return this.http.post(this.url, document);
  }

  update(id: number, document: SaveMedicalDocument): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, document);
  }

  delete(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}
