import { BaseCrudService } from '@/abstracts/base-crud-service';
import { City } from '@/models/clinic/lookup/city';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { forkJoin, map, Observable } from 'rxjs';
import { ENDPOINTS } from '@/constants/endpoints';
import { Governorate, GovernorateCities } from '@/models/clinic/lookup/governorate';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';

@CastResponseContainer({
  $default: { model: () => City },
  $pagination: { model: () => PaginatedList<City>, shape: { 'list.*': () => City } },
})
@Injectable({ providedIn: 'root' })
export class CityService extends BaseCrudService<City> {
  override serviceName: string = 'CityService';
  override getUrlSegment(): string { return this.urlService.URLS['CITIES']; }

  loadGovernorates(): Observable<Governorate[]> {
    return this.http
      .get<ResponseData<Governorate[]>>(this.urlService.URLS.MAIN_URL + ENDPOINTS.LOOKUP.GOVERNORATE)
      .pipe(map((response) => unwrapResponse<Governorate[]>(response)));
  }

  loadByGovernorate(): Observable<GovernorateCities[]> {
    return forkJoin([this.loadGovernorates(), this.load()]).pipe(
      map(([governorates, cities]) =>
        governorates
          .map((governorate) => ({
            ...governorate,
            cities: cities.filter((city) => city.fkGovernorateId === governorate.id),
          }))
          .filter((governorate) => governorate.cities.length)
      )
    );
  }
}
