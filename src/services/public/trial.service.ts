import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { map } from 'rxjs';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

// Shown until the API answers
const DEFAULT_DAYS = 30;

// The free trial of a new doctor. The admin changes its length.
@Injectable({ providedIn: 'root' })
export class TrialService {
  readonly days = signal(DEFAULT_DAYS);

  constructor() {
    const http = inject(HttpClient);
    http.get<ResponseData<number>>(`${inject(UrlService).URLS.SUBSCRIPTIONS}/trial-days`)
      .pipe(map((response) => unwrapResponse<number>(response)))
      .subscribe({ next: (days) => this.days.set(days), error: () => {} });
  }
}
