import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { WhatsAppAccount, WhatsAppSignup } from '@/models/clinic/whatsapp/whatsapp-account';
import { SingleResponseData } from '@/models/shared/response/single-response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

@Injectable({ providedIn: 'root' })
export class WhatsAppAccountService {
  private http = inject(HttpClient);
  private url = inject(UrlService).URLS.MAIN_URL + 'whatsapp-account';

  get(): Observable<WhatsAppAccount> {
    return this.http
      .get<SingleResponseData<WhatsAppAccount>>(this.url, { withCredentials: true })
      .pipe(map((response) => unwrapResponse<WhatsAppAccount>(response)));
  }

  connect(signup: WhatsAppSignup): Observable<WhatsAppAccount> {
    return this.http
      .post<SingleResponseData<WhatsAppAccount>>(this.url, signup, { withCredentials: true })
      .pipe(map((response) => unwrapResponse<WhatsAppAccount>(response)));
  }

  disconnect(): Observable<unknown> {
    return this.http.delete(this.url, { withCredentials: true });
  }
}
