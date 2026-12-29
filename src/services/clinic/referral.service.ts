import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Referral } from '@/models/clinic/referral/referral';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: { model: () => Referral },
  $pagination: { model: () => PaginatedList<Referral>, shape: { 'list.*': () => Referral } },
})
@Injectable({ providedIn: 'root' })
export class ReferralService extends BaseCrudService<Referral> {
  override serviceName: string = 'ReferralService';
  override getUrlSegment(): string { return this.urlService.URLS['REFERRALS']; }
}
