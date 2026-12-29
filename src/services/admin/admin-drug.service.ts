import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { ENDPOINTS } from '@/constants/endpoints';
import { DrugCatalogStatus, DrugImport } from '@/models/admin/drug-import';
import { Drug } from '@/models/clinic/drug';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';

@CastResponseContainer({
  $default: { model: () => Drug },
  $pagination: { model: () => PaginatedList<Drug>, shape: { 'list.*': () => Drug } },
})
@Injectable({ providedIn: 'root' })
export class AdminDrugService extends BaseCrudService<Drug> {
  override serviceName = 'AdminDrugService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + ENDPOINTS.ADMIN.DRUG;
  }

  setActive(id: number, isActive: boolean): Observable<boolean> {
    return this.http
      .put<ResponseData<boolean>>(`${this.getUrlSegment()}/${id}/active`, { isActive })
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  getStatus(): Observable<DrugCatalogStatus> {
    return this.http
      .get<ResponseData<DrugCatalogStatus>>(`${this.getUrlSegment()}/status`)
      .pipe(map((response) => unwrapResponse<DrugCatalogStatus>(response)));
  }

  importFile(file: File): Observable<DrugImport> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<ResponseData<DrugImport>>(`${this.getUrlSegment()}/import`, formData)
      .pipe(map((response) => unwrapResponse<DrugImport>(response)));
  }

  importFromSource(): Observable<DrugImport> {
    return this.http
      .post<ResponseData<DrugImport>>(`${this.getUrlSegment()}/import-from-source`, null)
      .pipe(map((response) => unwrapResponse<DrugImport>(response)));
  }
}
