import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Prescription, PrescriptionChange } from '@/models/clinic/prescription';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Prescription },
  $pagination: { model: () => PaginatedList<Prescription>, shape: { 'list.*': () => Prescription } },
})
@Injectable({ providedIn: 'root' })
export class PrescriptionService extends BaseCrudService<Prescription> {
  override serviceName = 'PrescriptionService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + 'prescriptions';
  }

  // How it was before each change made after the visit
  getChanges(id: number): Observable<PrescriptionChange[]> {
    return this.http
      .get<ResponseData<PrescriptionChange[]>>(`${this.getUrlSegment()}/${id}/changes`)
      .pipe(map((response) => unwrapResponse<PrescriptionChange[]>(response)));
  }
}
