import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Visit } from '@/models/clinic/visit';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { CastResponseContainer } from 'cast-response';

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
}
