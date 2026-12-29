import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { PatientRecord, SharedPerson, SharedRecord } from '@/models/clinic/patient-record';
import { ResponseData } from '@/models/shared/response/response-data';
import { MedicalDocumentService } from '@/services/clinic/medical-document.service';
import { PatientService } from '@/services/clinic/patient.service';
import { VisitService } from '@/services/clinic/visit.service';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

// The medical record of one patient: the doctor's own part, and the part from other doctors
@Injectable({ providedIn: 'root' })
export class PatientRecordService {
  private http = inject(HttpClient);
  private mainUrl = inject(UrlService).URLS.MAIN_URL;
  private patientService = inject(PatientService);
  private visitService = inject(VisitService);
  private documentService = inject(MedicalDocumentService);

  // The names of the other doctors come only with the record to print
  load(patientId: number, toPrint = false): Observable<PatientRecord> {
    return forkJoin({
      patient: this.patientService.getById(patientId),
      visits: this.visitService.getByPatient(patientId),
      documents: this.documentService.getByPatient(patientId),
      shared: this.get<SharedRecord>(patientId, toPrint ? '/print' : ''),
    });
  }

  // Who may be the same person with other doctors
  getPeople(patientId: number): Observable<SharedPerson[]> {
    return this.get(patientId, '/people');
  }

  confirmPeople(patientId: number, otherPatientIds: number[]): Observable<unknown> {
    return this.http.put(`${this.mainUrl}patients/${patientId}/shared-record/people`, otherPatientIds);
  }

  private get<T>(patientId: number, path: string): Observable<T> {
    return this.http
      .get<ResponseData<T>>(`${this.mainUrl}patients/${patientId}/shared-record${path}`)
      .pipe(map((response) => unwrapResponse<T>(response)));
  }
}
