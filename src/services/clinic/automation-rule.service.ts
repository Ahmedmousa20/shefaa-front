import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { AutomationRule } from '@/models/clinic/automation-rule';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { SingleResponseData } from '@/models/shared/response/single-response-data';
import { unwrapResponse } from '@/utils/api-response';

@CastResponseContainer({
  $default: { model: () => AutomationRule },
  $pagination: { model: () => PaginatedList<AutomationRule>, shape: { 'list.*': () => AutomationRule } },
})
@Injectable({ providedIn: 'root' })
export class AutomationRuleService extends BaseCrudService<AutomationRule> {
  override serviceName = 'AutomationRuleService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + 'automation-rules';
  }

  @CastResponse()
  setActive(id: number, isActive: boolean): Observable<AutomationRule> {
    return this.http
      .put<SingleResponseData<AutomationRule>>(`${this.getUrlSegment()}/${id}/active`, { isActive }, { withCredentials: true })
      .pipe(map((response) => unwrapResponse<AutomationRule>(response)));
  }
}
