import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, filter, map, Observable, of, shareReplay, Subject, switchMap, take, timeout } from 'rxjs';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

const WAIT_MS = 30_000;

// Proves to the API that a person sends a public form. <app-human-check> in the form gets the proof from Cloudflare.
@Injectable({ providedIn: 'root' })
export class HumanCheckService {
  private http = inject(HttpClient);
  private urlService = inject(UrlService);
  private token$ = new BehaviorSubject<string | null>(null);
  // A proof works once, so the form asks Cloudflare for another
  readonly used$ = new Subject<void>();

  // Empty while the check is off
  readonly siteKey$: Observable<string> = this.http.get<ResponseData<string>>(`${this.urlService.URLS.MAIN_URL}public/human-check`).pipe(
    map((response) => unwrapResponse<string>(response)),
    shareReplay(1),
    catchError(() => of(''))
  );

  setToken(token: string | null): void {
    this.token$.next(token);
  }

  // Calls the API with the proof, once there is one
  send<T>(request: (headers: Record<string, string>) => Observable<T>): Observable<T> {
    return this.siteKey$.pipe(
      switchMap((siteKey) => {
        if (!siteKey) return request({});
        return this.token$.pipe(
          filter((token) => token !== null),
          take(1),
          // Without a proof the API refuses the form and says why
          timeout({ first: WAIT_MS, with: () => of('') }),
          switchMap((token) => {
            this.setToken(null);
            this.used$.next();
            return request({ 'X-Human-Check': token });
          })
        );
      })
    );
  }
}
