import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { ResponseData } from '@/models/shared/response/response-data';
import { ToastService } from '@/services/shared/toast-service.service';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

// The picture or PDF of an electronic transfer. It is uploaded first, then its name is saved with the payment.
@Injectable({ providedIn: 'root' })
export class PaymentAttachmentService {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private mainUrl = inject(UrlService).URLS.MAIN_URL;

  // The file is optional, so without one there is no name either
  upload(file: File | null): Observable<string | undefined> {
    if (!file) return of(undefined);

    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<ResponseData<string>>(`${this.mainUrl}accounts/attachments`, formData)
      .pipe(map((response) => unwrapResponse<string>(response)));
  }

  // A visit fee has an appointmentId, any other payment has a paymentId
  open(payment: { paymentId?: number; appointmentId?: number }): void {
    const path = payment.paymentId
      ? `accounts/payments/${payment.paymentId}/attachment`
      : `appointments/${payment.appointmentId}/payment-attachment`;

    // Opened before the file arrives, because the browser blocks a tab that opens later
    const tab = window.open('', '_blank');
    // The file needs the user's token, so it can't be a plain link
    this.http.get(this.mainUrl + path, { responseType: 'blob' }).subscribe({
      next: (file) => {
        const url = URL.createObjectURL(file);
        if (tab) tab.location.href = url;
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: () => {
        tab?.close();
        this.toast.show('error', 'ACCOUNTS.ATTACHMENT_FAILED');
      },
    });
  }
}
