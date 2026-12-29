import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { ENDPOINTS } from '@/constants/endpoints';
import { AdminCity } from '@/models/admin/admin-city';
import { PaginatedList } from '@/models/shared/response/paginated-list';

@CastResponseContainer({
  $default: { model: () => AdminCity },
  $pagination: { model: () => PaginatedList<AdminCity>, shape: { 'list.*': () => AdminCity } },
})
@Injectable({ providedIn: 'root' })
export class AdminCityService extends BaseCrudService<AdminCity> {
  override serviceName = 'AdminCityService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + ENDPOINTS.ADMIN.CITY;
  }
}
