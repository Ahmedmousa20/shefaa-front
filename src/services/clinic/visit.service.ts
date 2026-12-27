import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Visit } from '@/models/clinic/visit';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ListResponseData } from '@/models/shared/response/list-response-data';
import { CastResponse, CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Visit },
  $pagination: { model: () => PaginatedList<Visit>, shape: { 'list.*': () => Visit } },
})
@Injectable({ providedIn: 'root' })
export class VisitService extends BaseCrudService<Visit> {
  override serviceName = 'VisitService';

  override getUrlSegment(): string {
    return this.urlService.URLS.VISITS;
  }

  @CastResponse()
  getByPatient(patientId: number): Observable<Visit[]> {
    return this.http
      .get<ListResponseData<Visit>>(`${this.getUrlSegment()}/by-patient/${patientId}`, { withCredentials: true })
      .pipe(map((response) => response.data as Visit[]));
  }
}
