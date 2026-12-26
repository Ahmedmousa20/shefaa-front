import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, catchError } from 'rxjs';
import { UrlService } from '@/services/url.service';

export interface AppConfig {
  API_URL: string;
  VERSION: string;
  ENVIRONMENT: string;
  EXTERNAL_PROTOCOLS?: string[];
  // Domain of the doctors' pages, without https://. Empty: the address the app is open on
  PUBLIC_DOMAIN?: string;
  // True once <slug>.<domain> really opens the doctor's page
  SUBDOMAINS_ENABLED?: boolean;
  // Support number with its country code, such as 2010xxxxxxxx. Empty: no help link
  SUPPORT_WHATSAPP?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  CONFIG: AppConfig = {
    API_URL: '/api/',
    VERSION: '1.0.0',
    ENVIRONMENT: 'development',
  };
  BASE_URL = '';

  private http = inject(HttpClient);
  private urlService = inject(UrlService);

  load(): Observable<AppConfig> {
    return this.http.get<AppConfig>('assets/environment.json').pipe(
      tap((config) => {
        this.CONFIG = { ...this.CONFIG, ...config };
      }),
      catchError(() => {
        // use defaults if config file not found
        return of(this.CONFIG);
      }),
      tap(() => {
        this.BASE_URL = this.CONFIG.API_URL;
        this.urlService.setConfigService(this);
        this.urlService.prepareUrls();
      })
    );
  }
}
