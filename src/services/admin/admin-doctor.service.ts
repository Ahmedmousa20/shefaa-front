import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { ENDPOINTS } from '@/constants/endpoints';
import { AdminDoctor } from '@/models/admin/admin-doctor';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { RegisterModel } from '@/models/auth/register-model';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';

@CastResponseContainer({
  $default: { model: () => AdminDoctor },
  $pagination: { model: () => PaginatedList<AdminDoctor>, shape: { 'list.*': () => AdminDoctor } },
})
@Injectable({ providedIn: 'root' })
export class AdminDoctorService extends BaseCrudService<AdminDoctor> {
  override serviceName = 'AdminDoctorService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + ENDPOINTS.ADMIN.DOCTOR;
  }

  // Opens the same account as the registration page
  register(doctor: RegisterModel): Observable<boolean> {
    return this.http
      .post<ResponseData<boolean>>(this.getUrlSegment(), doctor)
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }

  setActive(id: number, isActive: boolean): Observable<boolean> {
    return this.http
      .put<ResponseData<boolean>>(`${this.getUrlSegment()}/${id}/active`, { isActive })
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }
}
