import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Doctor } from '@/models/clinic/doctor/doctor';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';

@CastResponseContainer({
  $default: { model: () => Doctor },
  $pagination: { model: () => PaginatedList<Doctor>, shape: { 'list.*': () => Doctor } },
})
@Injectable({ providedIn: 'root' })
export class DoctorService extends BaseCrudService<Doctor> {
  override serviceName: string = 'DoctorService';

  override getUrlSegment(): string {
    return this.urlService.URLS['DOCTORS'];
  }

  // The signed-in doctor with the qualifications and services
  loadProfile(): Observable<Doctor> {
    return this.http.get<ResponseData<Doctor>>(`${this.getUrlSegment()}/me`).pipe(map((response) => unwrapResponse<Doctor>(response)));
  }

  saveProfile(profile: Partial<Doctor>): Observable<Doctor> {
    return this.http.put<ResponseData<Doctor>>(this.getUrlSegment(), profile).pipe(map((response) => unwrapResponse<Doctor>(response)));
  }

  saveSlug(slug: string): Observable<string> {
    return this.http.put<ResponseData<string>>(`${this.getUrlSegment()}/slug`, { slug }).pipe(map((response) => unwrapResponse<string>(response)));
  }

  // The address of the stored photo
  uploadPhoto(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.put<ResponseData<string>>(`${this.getUrlSegment()}/photo`, formData).pipe(map((response) => unwrapResponse<string>(response)));
  }
}
