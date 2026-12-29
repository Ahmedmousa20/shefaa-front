import { inject, Injectable } from '@angular/core';
import { ConfigService } from '@/services/config.service';

// Addresses of the doctors' public pages. The domain comes from assets/environment.json.
@Injectable({ providedIn: 'root' })
export class PublicUrlService {
  private config = inject(ConfigService);

  get domain(): string {
    return this.config.CONFIG.PUBLIC_DOMAIN || location.host;
  }

  get subdomainsEnabled(): boolean {
    return !!this.config.CONFIG.SUBDOMAINS_ENABLED;
  }

  pageUrl(slug: string): string {
    return `${this.origin}/d/${slug}`;
  }

  // The record of a patient, as their QR code opens it
  recordUrl(token: string): string {
    return `${this.origin}/r/${token}`;
  }

  private get origin(): string {
    return this.config.CONFIG.PUBLIC_DOMAIN ? `https://${this.domain}` : location.origin;
  }
}
