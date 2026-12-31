import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { DemoRequest } from '@/models/public/demo-request';
import { ResponseData } from '@/models/shared/response/response-data';
import { HumanCheckService } from '@/services/public/human-check.service';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

@Injectable({ providedIn: 'root' })
export class DemoRequestService {
  private http = inject(HttpClient);
  private urlService = inject(UrlService);
  private humanCheck = inject(HumanCheckService);

  send(request: DemoRequest): Observable<boolean> {
    return this.humanCheck
      .send((headers) => this.http.post<ResponseData<boolean>>(this.urlService.URLS.PUBLIC_DEMO_REQUESTS, request, { headers }))
      .pipe(map((response) => unwrapResponse<boolean>(response)));
  }
}
