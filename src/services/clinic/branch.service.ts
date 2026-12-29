import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Branch } from '@/models/clinic/branch';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Branch },
  $pagination: { model: () => PaginatedList<Branch>, shape: { 'list.*': () => Branch } },
})
@Injectable({ providedIn: 'root' })
export class BranchService extends BaseCrudService<Branch> {
  override serviceName = 'BranchService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + 'branches';
  }
}
