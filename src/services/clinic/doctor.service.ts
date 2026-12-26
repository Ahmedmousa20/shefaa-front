import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Doctor } from '@/models/clinic/doctor/doctor';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { SingleResponseData } from '@/models/shared/response/single-response-data';
import { ListResponseData } from '@/models/shared/response/list-response-data';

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

  getQualifications(): Observable<string[]> {
    return this.http
      .get<ListResponseData<string>>(this.getUrlSegment() + '/qualifications', { withCredentials: true })
      .pipe(map((r) => r.data as string[]));
  }

  updateQualifications(qualifications: string[]): Observable<any> {
    return this.http.put(this.getUrlSegment() + '/qualifications', qualifications, { withCredentials: true });
  }

  getServices(): Observable<string[]> {
    return this.http
      .get<ListResponseData<string>>(this.getUrlSegment() + '/services', { withCredentials: true })
      .pipe(map((r) => r.data as string[]));
  }

  updateServices(services: string[]): Observable<any> {
    return this.http.put(this.getUrlSegment() + '/services', services, { withCredentials: true });
  }

  uploadPhoto(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.put(this.getUrlSegment() + '/photo', formData, { withCredentials: true });
  }
}
