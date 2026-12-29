import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Patient } from '@/models/clinic/patient';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';

@CastResponseContainer({
  $default: { model: () => Patient },
  $pagination: { model: () => PaginatedList<Patient>, shape: { 'list.*': () => Patient } },
})
@Injectable({ providedIn: 'root' })
export class PatientService extends BaseCrudService<Patient> {
  override serviceName = 'PatientService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + 'patients';
  }

  // Everyone registered with this number, the oldest first
  getByMobile(mobile: string): Observable<Patient[]> {
    return this.http
      .get<ResponseData<Patient[]>>(`${this.getUrlSegment()}/by-mobile`, { params: { mobile }, headers: { 'X-Skip-Loading': 'true' } })
      .pipe(map((response) => unwrapResponse<Patient[]>(response)));
  }
}
