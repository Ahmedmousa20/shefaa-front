import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  AccountDay, AccountDayDetails, AccountDebt, PatientAccount, PatientBalance, SaveCharge, SavePayment,
} from '@/models/clinic/account';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

export interface BalanceQuery {
  search: string;
  onlyOwing: boolean;
  pageNumber: number;
  pageSize: number;
}

// What the patients have to pay, what they paid and what is left
@Injectable({ providedIn: 'root' })
export class AccountService {
  private http = inject(HttpClient);
  private url = inject(UrlService).URLS.MAIN_URL + 'accounts';

  getDay(day: string): Observable<AccountDayDetails> {
    return this.get(`days/${day}`);
  }

  // month is "yyyy-MM". Days without any money are left out.
  getMonth(month: string): Observable<AccountDay[]> {
    return this.get(`months/${month.replace('-', '/')}`);
  }

  getDebt(): Observable<AccountDebt> {
    return this.get('debt');
  }

  getBalances(query: BalanceQuery): Observable<PaginatedList<PatientBalance>> {
    return this.get('patients', { ...query });
  }

  getPatientAccount(patientId: number): Observable<PatientAccount> {
    return this.get(`patients/${patientId}`);
  }

  getChargeTitles(): Observable<string[]> {
    return this.get('charge-titles');
  }

  addCharge(charge: SaveCharge): Observable<unknown> {
    return this.http.post(`${this.url}/charges`, charge);
  }

  updateCharge(id: number, charge: SaveCharge): Observable<unknown> {
    return this.http.put(`${this.url}/charges/${id}`, charge);
  }

  deleteCharge(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/charges/${id}`);
  }

  addPayment(chargeId: number, payment: SavePayment): Observable<unknown> {
    return this.http.post(`${this.url}/charges/${chargeId}/payments`, payment);
  }

  deletePayment(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/payments/${id}`);
  }

  private get<T>(path: string, params: Record<string, string | number | boolean> = {}): Observable<T> {
    return this.http
      .get<ResponseData<T>>(`${this.url}/${path}`, { params })
      .pipe(map((response) => unwrapResponse<T>(response)));
  }
}
