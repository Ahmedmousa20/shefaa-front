import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Appointment } from '@/models/clinic/appointment';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { CastResponseContainer } from 'cast-response';
import { Observable } from 'rxjs';

// The status end points of the API. The server refuses a step that doesn't fit the current status.
export type AppointmentAction = 'confirm' | 'check-in' | 'start-exam' | 'complete' | 'cancel' | 'no-show';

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

  changeStatus(id: number, action: AppointmentAction): Observable<unknown> {
    return this.http.post(`${this.getUrlSegment()}/${action}/${id}`, null);
  }
}
