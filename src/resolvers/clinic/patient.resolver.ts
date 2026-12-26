import { Patient } from '@/models/clinic/patient';
import { PaginationParams } from '@/models/shared/pagination-params';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { PatientService } from '@/services/clinic/patient.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';

export const patientResolver: ResolveFn<PaginatedList<Patient> | null> = () => {
  const service = inject(PatientService);
  return service.loadPaginated(new PaginationParams()).pipe(catchError(() => of(null)));
};
