import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { ENDPOINTS } from '@/constants/endpoints';
import { AdminDemoRequest } from '@/models/admin/demo-request';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';

@CastResponseContainer({
  $default: { model: () => AdminDemoRequest },
  $pagination: { model: () => PaginatedList<AdminDemoRequest>, shape: { 'list.*': () => AdminDemoRequest } },
})
@Injectable({ providedIn: 'root' })
export class AdminDemoRequestService extends BaseCrudService<AdminDemoRequest> {
  override serviceName = 'AdminDemoRequestService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + ENDPOINTS.ADMIN.DEMO_REQUEST;
  }

  setContacted(id: number, value: boolean): Observable<boolean> {
    return this.http
      .put<ResponseData<boolean>>(`${this.getUrlSegment()}/${id}/contacted`, {}, { params: { value } })
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }
}
