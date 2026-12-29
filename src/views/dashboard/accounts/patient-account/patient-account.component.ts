import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, filter, map, merge, Observable, Subject, switchMap } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { AccountCharge, AccountPayment, PatientAccount } from '@/models/clinic/account';
import { ChargeNamePipe } from '@/pipes/charge-name.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { AccountService } from '@/services/clinic/account.service';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { SharedService } from '@/services/shared.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { getApiErrorKey } from '@/utils/api-response';

// Everything one patient has to pay for, with the payments of each. Only the doctor changes or deletes.
@Component({
  selector: 'app-patient-account',
  imports: [RouterLink, TranslatePipe, ChargeNamePipe, LocaleDatePipe, LocaleNumberPipe, EmptyStateComponent, ListSkeletonComponent],
  templateUrl: './patient-account.component.html',
  styleUrl: './patient-account.component.scss',
})
export class PatientAccountComponent {
  private accountService = inject(AccountService);
  private appointmentService = inject(AppointmentService);
  private confirmation = inject(ConfirmationService);
  private sharedService = inject(SharedService);
  private toast = inject(ToastService);
  protected readonly dialogs = inject(ClinicDialogsService);
  protected readonly isDoctor = inject(AuthService).isDoctor();

  protected readonly account = signal<PatientAccount | null>(null);
  protected readonly state = signal<'loading' | 'ready' | 'missing' | 'failed'>('loading');
  protected readonly collecting = signal(false);
  protected readonly retry$ = new Subject<void>();
  protected readonly paymentMethod = PaymentMethod;

  constructor() {
    const route = inject(ActivatedRoute);
    const opened$ = route.paramMap.pipe(map(() => this.state.set('loading')));
    merge(opened$, this.sharedService.clinicDataSaved$, this.retry$)
      .pipe(
        switchMap(() =>
          this.accountService.getPatientAccount(Number(route.snapshot.paramMap.get('id'))).pipe(
            catchError((error) => {
              this.state.set(error.status === 404 ? 'missing' : 'failed');
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((account) => {
        this.account.set(account);
        this.state.set('ready');
      });
  }

  protected addCharge({ patientId, patientName }: PatientAccount): void {
    this.dialogs.addCharge({ id: patientId, name: patientName });
  }

  // A visit fee is paid in one go, the same as from the appointments page
  protected collectFee(charge: AccountCharge): void {
    this.collecting.set(true);
    this.appointmentService.collectFee(charge.appointmentId!).subscribe({
      next: () => {
        this.collecting.set(false);
        this.saved('APPOINTMENTS.FEE_COLLECTED');
      },
      error: (error) => {
        this.collecting.set(false);
        this.showError(error);
      },
    });
  }

  protected deleteCharge(charge: AccountCharge): void {
    this.confirmDelete('ACCOUNTS.DELETE_CHARGE_CONFIRM', this.accountService.deleteCharge(charge.chargeId!));
  }

  protected deletePayment(payment: AccountPayment): void {
    this.confirmDelete('ACCOUNTS.DELETE_PAYMENT_CONFIRM', this.accountService.deletePayment(payment.paymentId!));
  }

  private confirmDelete(message: string, request: Observable<unknown>): void {
    this.confirmation
      .open({ messages: [message], confirmText: 'COMMON.DELETE', cancelText: 'COMMON.BACK', danger: true })
      .afterClosed()
      .pipe(
        filter((result) => result === DIALOG_ENUM.OK),
        switchMap(() => request)
      )
      .subscribe({ next: () => this.saved('ACCOUNTS.DELETED'), error: (error) => this.showError(error) });
  }

  private saved(message: string): void {
    this.toast.show('success', message);
    this.sharedService.clinicDataSaved$.next();
  }

  private showError(error: unknown): void {
    this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }
}
