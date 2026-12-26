import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Patient } from '@/models/clinic/patient';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Patient },
  $pagination: { model: () => PaginatedList<Patient>, shape: { 'list.*': () => Patient } },
})
@Injectable({ providedIn: 'root' })
export class PatientService extends BaseCrudService<Patient> {
  override serviceName = 'PatientService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + 'patients';
  }
}
