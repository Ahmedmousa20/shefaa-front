import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Prescription } from '@/models/clinic/prescription';
import { PaginatedList } from '@/models/shared/response/paginated-list';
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
}
