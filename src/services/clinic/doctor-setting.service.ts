import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

export interface PaymentMethodSettings {
  acceptCash: boolean;
  acceptElectronic: boolean;
}

export interface BookingSettings extends PaymentMethodSettings {
  autoConfirmOnline: boolean;
  bookingWindowDays: number;
  notifyMobile?: string | null;
}

export interface PrescriptionSettings {
  brandingType: PrescriptionBranding;
}

export interface DomainSettings {
  customDomain?: string | null;
}

@Injectable({ providedIn: 'root' })
export class DoctorSettingService {
  private http = inject(HttpClient);
  private url = inject(UrlService).URLS.DOCTOR_SETTINGS;

  getBooking(): Observable<BookingSettings> {
    return this.get<BookingSettings>('booking');
  }

  saveBooking(settings: BookingSettings): Observable<BookingSettings> {
    return this.put('booking', settings);
  }

  // Assistants can read these too
  getPaymentMethods(): Observable<PaymentMethodSettings> {
    return this.get<PaymentMethodSettings>('payment-methods');
  }

  getPrescription(): Observable<PrescriptionSettings> {
    return this.get<PrescriptionSettings>('prescription');
  }

  savePrescription(settings: PrescriptionSettings): Observable<PrescriptionSettings> {
    return this.put('prescription', settings);
  }

  getDomain(): Observable<DomainSettings> {
    return this.get<DomainSettings>('domain');
  }

  saveDomain(settings: DomainSettings): Observable<DomainSettings> {
    return this.put('domain', settings);
  }

  private get<T>(group: string): Observable<T> {
    return this.http.get<ResponseData<T>>(`${this.url}/${group}`).pipe(map((response) => unwrapResponse<T>(response)));
  }

  private put<T>(group: string, settings: T): Observable<T> {
    return this.http.put<ResponseData<T>>(`${this.url}/${group}`, settings).pipe(map((response) => unwrapResponse<T>(response)));
  }
}
