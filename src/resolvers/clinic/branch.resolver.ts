import { Branch } from '@/models/clinic/branch';
import { PaginationParams } from '@/models/shared/pagination-params';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { BranchService } from '@/services/clinic/branch.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';

export const branchResolver: ResolveFn<PaginatedList<Branch> | null> = () => {
  const service = inject(BranchService);
  return service.loadPaginated(new PaginationParams()).pipe(catchError(() => of(null)));
};
