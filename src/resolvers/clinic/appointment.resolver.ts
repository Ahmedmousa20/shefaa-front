import { Appointment } from '@/models/clinic/appointment';
import { AppointmentFilter } from '@/models/clinic/filters/appointment-filter';
import { PaginationParams } from '@/models/shared/pagination-params';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';

// The list opens on today
export const appointmentResolver: ResolveFn<PaginatedList<Appointment> | null> = () => {
  const service = inject(AppointmentService);
  return service.loadPaginated(new PaginationParams(), AppointmentFilter.of('day') as never).pipe(catchError(() => of(null)));
};
