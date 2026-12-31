import { inject, Type } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { PaginationParams } from '@/models/shared/pagination-params';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { AdminCityService } from '@/services/admin/admin-city.service';
import { AdminDemoRequestService } from '@/services/admin/admin-demo-request.service';
import { AdminDoctorService } from '@/services/admin/admin-doctor.service';
import { AdminDrugService } from '@/services/admin/admin-drug.service';
import { AdminPlanService } from '@/services/admin/admin-plan.service';
import { AdminSpecialtyService } from '@/services/admin/admin-specialty.service';
import { AdminSubscriptionService } from '@/services/admin/admin-subscription.service';

// The first page of a list; null when it can't be loaded, so that the list page shows the error
function firstPageOf<Model>(service: Type<BaseCrudService<Model>>): ResolveFn<PaginatedList<Model> | null> {
  return () =>
    inject(service)
      .loadPaginated(new PaginationParams())
      .pipe(catchError(() => of(null)));
}

export const adminDoctorResolver = firstPageOf(AdminDoctorService);
export const adminSubscriptionResolver = firstPageOf(AdminSubscriptionService);
export const adminPlanResolver = firstPageOf(AdminPlanService);
export const adminDemoRequestResolver = firstPageOf(AdminDemoRequestService);
export const adminCityResolver = firstPageOf(AdminCityService);
export const adminSpecialtyResolver = firstPageOf(AdminSpecialtyService);
export const adminDrugResolver = firstPageOf(AdminDrugService);
