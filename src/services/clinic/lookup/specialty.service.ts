import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Specialty } from '@/models/clinic/lookup/specialty';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Specialty },
  $pagination: { model: () => PaginatedList<Specialty>, shape: { 'list.*': () => Specialty } },
})
@Injectable({ providedIn: 'root' })
export class SpecialtyService extends BaseCrudService<Specialty> {
  override serviceName: string = 'SpecialtyService';
  override getUrlSegment(): string { return this.urlService.URLS['SPECIALTIES']; }
}
