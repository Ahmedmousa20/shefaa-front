import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { ENDPOINTS } from '@/constants/endpoints';
import { AdminPlan } from '@/models/admin/admin-plan';
import { PaginatedList } from '@/models/shared/response/paginated-list';

@CastResponseContainer({
  $default: { model: () => AdminPlan },
})
@Injectable({ providedIn: 'root' })
export class AdminPlanService extends BaseCrudService<AdminPlan> {
  override serviceName = 'AdminPlanService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + ENDPOINTS.ADMIN.PLAN;
  }

  // There are only a few plans, so the API sends all of them in one page
  override loadPaginated(): Observable<PaginatedList<AdminPlan>> {
    return this.load().pipe(map((list) => Object.assign(new PaginatedList<AdminPlan>(), { list })));
  }
}
