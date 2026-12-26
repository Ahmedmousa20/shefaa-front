import { BaseCrudService } from '@/abstracts/base-crud-service';
import { PageText } from '@/models/clinic/page-config/page-text';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { SingleResponseData } from '@/models/shared/response/single-response-data';

@CastResponseContainer({
  $default: { model: () => PageText },
  $pagination: { model: () => PaginatedList<PageText>, shape: { 'list.*': () => PageText } },
})
@Injectable({ providedIn: 'root' })
export class PageTextService extends BaseCrudService<PageText> {
  override serviceName: string = 'PageTextService';
  override getUrlSegment(): string { return this.urlService.URLS['PAGE_TEXTS']; }

  getByLanguage(lang: string = 'ar'): Observable<PageText> {
    return this.http.get<SingleResponseData<PageText>>(this.getUrlSegment() + '/by-language', {
      params: { lang }, withCredentials: true,
    }).pipe(map((r) => r.data));
  }
}
