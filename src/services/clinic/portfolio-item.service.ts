import { BaseCrudService } from '@/abstracts/base-crud-service';
import { PortfolioItem } from '@/models/clinic/portfolio/portfolio-item';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { ListResponseData } from '@/models/shared/response/list-response-data';

@CastResponseContainer({
  $default: { model: () => PortfolioItem },
  $pagination: { model: () => PaginatedList<PortfolioItem>, shape: { 'list.*': () => PortfolioItem } },
})
@Injectable({ providedIn: 'root' })
export class PortfolioItemService extends BaseCrudService<PortfolioItem> {
  override serviceName: string = 'PortfolioItemService';
  override getUrlSegment(): string { return this.urlService.URLS['PORTFOLIO_ITEMS']; }

  @CastResponse()
  getByType(type: number): Observable<PortfolioItem[]> {
    return this.http.get<ListResponseData<PortfolioItem>>(this.getUrlSegment() + '/by-type', {
      params: { type: type.toString() }, withCredentials: true,
    }).pipe(map((r) => r.data as PortfolioItem[]));
  }
}
