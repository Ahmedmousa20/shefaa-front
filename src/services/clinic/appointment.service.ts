import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { Appointment } from '@/models/clinic/appointment';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { CastResponseContainer } from 'cast-response';
import { map, Observable } from 'rxjs';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { TodayQueue, WaitingScreen } from '@/models/clinic/queue';
import { ResponseData } from '@/models/shared/response/response-data';
import { unwrapResponse } from '@/utils/api-response';
import { toTimeSpan } from '@/utils/time';

// The status end points of the API. The server refuses a step that doesn't fit the current status.
export type AppointmentAction = 'confirm' | 'check-in' | 'start-exam' | 'complete' | 'cancel' | 'no-show';

@CastResponseContainer({
  $default: { model: () => Appointment },
  $pagination: { model: () => PaginatedList<Appointment>, shape: { 'list.*': () => Appointment } },
})
@Injectable({ providedIn: 'root' })
export class AppointmentService extends BaseCrudService<Appointment> {
  override serviceName = 'AppointmentService';

  override getUrlSegment(): string {
    return this.urlService.URLS.MAIN_URL + 'appointments';
  }

  changeStatus(id: number, action: AppointmentAction): Observable<unknown> {
    return this.http.post(`${this.getUrlSegment()}/${action}/${id}`, null);
  }

  // Null opens a new file for the patient
  choosePatient(id: number, patientId: number | null): Observable<unknown> {
    return this.http.post(`${this.getUrlSegment()}/choose-patient/${id}`, { patientId });
  }

  // A registered patient, or a new one with this name and mobile
  changePatient(id: number, patient: { patientId: number } | { patientName: string; patientMobile: string }): Observable<unknown> {
    return this.http.post(`${this.getUrlSegment()}/change-patient/${id}`, patient);
  }

  setUrgent(id: number, urgent: boolean): Observable<unknown> {
    return this.http.post(`${this.getUrlSegment()}/prioritize/${id}`, null, { params: { urgent } });
  }

  collectFee(id: number, payment: { paymentMethod: PaymentMethod; attachment?: string }): Observable<unknown> {
    return this.http.post(`${this.getUrlSegment()}/collect-fee/${id}`, payment);
  }

  getTodayQueue(): Observable<TodayQueue> {
    return this.get<TodayQueue>('queue/today');
  }

  getWaitingScreen(): Observable<WaitingScreen> {
    return this.get<WaitingScreen>('waiting-screen');
  }

  // Free times of a branch on a day ("yyyy-MM-dd"), as "HH:mm:ss"
  getAvailableSlots(branchId: number, date: string, visitType: VisitType): Observable<string[]> {
    return this.get<string[]>('available-slots', { branchId, date, visitType }).pipe(map((slots) => slots.map(toTimeSpan)));
  }

  private get<T>(path: string, params?: Record<string, string | number>): Observable<T> {
    return this.http
      .get<ResponseData<T>>(`${this.getUrlSegment()}/${path}`, { params })
      .pipe(map((response) => unwrapResponse<T>(response)));
  }
}
