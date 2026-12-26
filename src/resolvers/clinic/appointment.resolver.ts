import { Appointment } from '@/models/clinic/appointment';
import { PaginationParams } from '@/models/shared/pagination-params';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';

export const appointmentResolver: ResolveFn<PaginatedList<Appointment> | null> = () => {
  const service = inject(AppointmentService);
  return service.loadPaginated(new PaginationParams()).pipe(catchError(() => of(null)));
};
