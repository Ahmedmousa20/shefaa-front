import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Assistant } from '@/models/clinic/assistant/assistant';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Assistant },
  $pagination: { model: () => PaginatedList<Assistant>, shape: { 'list.*': () => Assistant } },
})
@Injectable({ providedIn: 'root' })
export class AssistantService extends BaseCrudService<Assistant> {
  override serviceName: string = 'AssistantService';
  override getUrlSegment(): string { return this.urlService.URLS['ASSISTANTS']; }
}
