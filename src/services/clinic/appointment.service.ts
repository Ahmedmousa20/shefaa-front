import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Appointment } from '@/models/clinic/appointment';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Appointment },
  $pagination: { model: () => PaginatedList<Appointment>, shape: { 'list.*': () => Appointment } },
})
@Injectable({ providedIn: 'root' })
export class AppointmentService extends BaseCrudService<Appointment> {
  override serviceName = 'AppointmentService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + 'appointments';
  }
}
