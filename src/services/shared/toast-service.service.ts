import { inject, Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  messageService = inject(MessageService);
  translate = inject(TranslateService);

  // detail and summary are translation keys
  show(
    severity: 'success' | 'info' | 'warn' | 'error',
    detail?: string,
    summary?: string,
    life = severity === 'error' ? 8000 : 4000, // an error needs time to be read
    detailParams?: Record<string, string>
  ) {
    const defaultSummary = 'COMMON.' + `${severity.toUpperCase()}_SUMMARY`;
    const defaultDetail = 'COMMON.' + `${severity.toUpperCase()}_DETAIL`;

    this.messageService.add({
      severity,
      summary: this.translate.instant(summary ?? defaultSummary),
      detail: this.translate.instant(detail ?? defaultDetail, detailParams),
      life,
    });
  }

  clear() {
    this.messageService.clear();
  }
}
