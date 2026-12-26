import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { ENDPOINTS } from '@/constants/endpoints';
import { AdminSpecialty } from '@/models/admin/admin-specialty';
import { PaginatedList } from '@/models/shared/response/paginated-list';

@CastResponseContainer({
  $default: { model: () => AdminSpecialty },
  $pagination: { model: () => PaginatedList<AdminSpecialty>, shape: { 'list.*': () => AdminSpecialty } },
})
@Injectable({ providedIn: 'root' })
export class AdminSpecialtyService extends BaseCrudService<AdminSpecialty> {
  override serviceName = 'AdminSpecialtyService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + ENDPOINTS.ADMIN.SPECIALTY;
  }
}
