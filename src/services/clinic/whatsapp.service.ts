import { BaseCrudService } from '@/abstracts/base-crud-service';
import { WhatsAppMessageType } from '@/enums/whatsapp-message-type.enum';
import { WhatsAppMessage } from '@/models/clinic/whatsapp/whatsapp-message';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';

@CastResponseContainer({
  $default: { model: () => WhatsAppMessage },
  $pagination: { model: () => PaginatedList<WhatsAppMessage>, shape: { 'list.*': () => WhatsAppMessage } },
})
@Injectable({ providedIn: 'root' })
export class WhatsAppService extends BaseCrudService<WhatsAppMessage> {
  override serviceName: string = 'WhatsAppService';
  override getUrlSegment(): string { return this.urlService.URLS['WHATSAPP_MESSAGES']; }

  getUsage(): Observable<{ sent: number; limit: number | null; isConnected: boolean }> {
    return this.http.get(this.getUrlSegment() + '/usage', { withCredentials: true })
      .pipe(map((r: any) => r.data));
  }

  // How many messages of each type the log has
  getCounts(): Observable<{ messageType: WhatsAppMessageType; count: number }[]> {
    return this.http.get(this.getUrlSegment() + '/counts', { withCredentials: true })
      .pipe(map((r: any) => r.data));
  }

  // Empties the log. What was sent still counts in the plan.
  clear(): Observable<unknown> {
    return this.http.delete(this.getUrlSegment(), { withCredentials: true });
  }
}
