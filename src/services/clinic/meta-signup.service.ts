import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { WhatsAppSignup } from '@/models/clinic/whatsapp/whatsapp-account';
import { LanguageService } from '@/services/shared/language.service';

interface FacebookSdk {
  init(options: { appId: string; version: string }): void;
  login(callback: (response: { authResponse?: { code?: string } | null }) => void, options: object): void;
}

type FacebookWindow = Window & { FB?: FacebookSdk };

// How long the window's ids may come after its code
const IDS_TIMEOUT = 5000;

// Meta's own window for linking a WhatsApp number (Embedded Signup). The clinic signs in there, not here.
@Injectable({ providedIn: 'root' })
export class MetaSignupService {
  private document = inject(DOCUMENT);
  private language = inject(LanguageService);
  private window = this.document.defaultView as FacebookWindow;
  private loading?: Promise<void>;

  // Loaded only when the clinic asks to link a number, so Facebook's script stays out of the other pages
  load(appId: string, version: string): Promise<void> {
    this.loading ??= new Promise<void>((resolve, reject) => {
      const script = this.document.createElement('script');
      script.src = `https://connect.facebook.net/${this.language.getLocale() === 'ar-EG' ? 'ar_AR' : 'en_US'}/sdk.js`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = () => {
        this.window.FB!.init({ appId, version });
        resolve();
      };
      script.onerror = () => {
        script.remove();
        this.loading = undefined;
        reject(new Error('The Facebook script was blocked'));
      };
      this.document.head.append(script);
    });
    return this.loading;
  }

  // Call it straight from a click, or the browser blocks the window. Null when the clinic closed it before the end.
  open(configurationId: string): Promise<WhatsAppSignup | null> {
    return new Promise((resolve) => {
      let code: string | undefined;
      let ids: Omit<WhatsAppSignup, 'code'> | undefined;

      const finish = () => {
        this.window.removeEventListener('message', onMessage);
        resolve(code ? { code, ...ids } : null);
      };
      // The ids come in a message, and the code in the answer of login()
      const onMessage = ({ origin, data }: MessageEvent) => {
        const { protocol, hostname } = new URL(origin === 'null' ? 'about:blank' : origin);
        if (protocol !== 'https:' || !/(^|\.)facebook\.com$/.test(hostname)) return;
        const event = this.parse(data);
        if (event?.type !== 'WA_EMBEDDED_SIGNUP' || !event.event?.startsWith('FINISH')) return;
        ids = { businessAccountId: event.data?.waba_id, phoneNumberId: event.data?.phone_number_id };
        if (code) finish();
      };
      this.window.addEventListener('message', onMessage);

      this.window.FB!.login(
        (response) => {
          code = response.authResponse?.code;
          if (!code || ids) finish();
          else setTimeout(finish, IDS_TIMEOUT);
        },
        {
          config_id: configurationId,
          response_type: 'code',
          override_default_response_type: true,
          // A number on the WhatsApp Business app can stay on the phone too
          extras: { setup: {}, featureType: 'whatsapp_business_app_onboarding', sessionInfoVersion: '3' },
        }
      );
    });
  }

  private parse(data: unknown): { type?: string; event?: string; data?: { waba_id?: string; phone_number_id?: string } } | null {
    try {
      return typeof data === 'string' ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }
}
