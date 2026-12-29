import { BaseCrudService } from '@/abstracts/base-crud-service';
import { PageSection } from '@/models/clinic/page-config/page-section';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { ListResponseData } from '@/models/shared/response/list-response-data';

@CastResponseContainer({
  $default: { model: () => PageSection },
  $pagination: { model: () => PaginatedList<PageSection>, shape: { 'list.*': () => PageSection } },
})
@Injectable({ providedIn: 'root' })
export class PageSectionService extends BaseCrudService<PageSection> {
  override serviceName: string = 'PageSectionService';
  override getUrlSegment(): string { return this.urlService.URLS['PAGE_SECTIONS']; }

  @CastResponse()
  getByDoctor(): Observable<PageSection[]> {
    return this.http.get<ListResponseData<PageSection>>(this.getUrlSegment() + '/by-doctor', { withCredentials: true })
      .pipe(map((r) => r.data as PageSection[]));
  }

  reorder(sections: PageSection[]): Observable<any> {
    return this.http.put(this.getUrlSegment() + '/reorder', sections, { withCredentials: true });
  }
}
