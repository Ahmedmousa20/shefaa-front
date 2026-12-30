import { Component, computed, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { EMPTY, filter, finalize, Observable, switchMap, tap } from 'rxjs';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { PaymentStatus } from '@/enums/payment-status.enum';
import { Appointment } from '@/models/clinic/appointment';
import { AuthService } from '@/services/auth/auth.service';
import { AppointmentAction, AppointmentService } from '@/services/clinic/appointment.service';
import { BookingPatientService } from '@/services/clinic/booking-patient.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { getApiErrorKey, getPatientInExam } from '@/utils/api-response';
import { clinicToday } from '@/utils/clinic-day';

const { Pending, Confirmed, CheckedIn, WithDoctor, Completed, Cancelled, NoShow } = AppointmentStatus;

const NEXT_STEPS: Partial<Record<AppointmentStatus, { action: AppointmentAction; label: string }>> = {
  [Pending]: { action: 'confirm', label: 'COMMON.CONFIRM' },
  [Confirmed]: { action: 'check-in', label: 'APPOINTMENTS.CHECK_IN' },
  [CheckedIn]: { action: 'start-exam', label: 'APPOINTMENTS.START_EXAM' },
  [WithDoctor]: { action: 'complete', label: 'APPOINTMENTS.COMPLETE' },
};

// What can be done with an appointment in its current status: the next step as a button, the rest in a menu.
// The server checks every step again.
@Component({
  selector: 'app-appointment-actions',
  imports: [TranslatePipe, Menu],
  templateUrl: './appointment-actions.component.html',
  styleUrl: './appointment-actions.component.scss',
})
export class AppointmentActionsComponent {
  readonly appointment = input.required<Appointment>();
  // The name of the patient who is with the doctor now, if there is one
  readonly patientInExam = input<string>();
  readonly changed = output<void>();

  private appointmentService = inject(AppointmentService);
  private bookingPatient = inject(BookingPatientService);
  private confirmation = inject(ConfirmationService);
  private dialogs = inject(ClinicDialogsService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private translate = inject(TranslateService);
  protected readonly isDoctor = inject(AuthService).isDoctor();
  private readonly language = toSignal(this.translate.onLangChange);

  protected readonly busy = signal(false);

  private readonly isFuture = computed(() => this.appointment().appointmentDate.slice(0, 10) > clinicToday());

  protected readonly isWithDoctor = computed(() => this.appointment().status === WithDoctor);

  protected readonly nextStep = computed(() => {
    const step = NEXT_STEPS[this.appointment().status as AppointmentStatus];
    return step?.action === 'check-in' && this.isFuture() ? undefined : step;
  });

  // Why this patient can't go in now. The button is dimmed and shows this text.
  protected readonly blockedReason = computed(() => {
    this.language();
    const patientName = this.patientInExam();
    if (this.nextStep()?.action !== 'start-exam' || !patientName) return '';
    return this.translate.instant('BOOKING.PATIENT_IN_EXAM', { patientName });
  });

  protected readonly menu = computed<MenuItem[]>(() => {
    this.language();
    const { id, fkPatientId, status, paymentStatus, isUrgent } = this.appointment();
    const item = (when: boolean, label: string, icon: string, command: () => void): MenuItem[] =>
      when ? [{ label: this.translate.instant(label), icon: `pi ${icon}`, command }] : [];
    const isBefore = [Pending, Confirmed].includes(status);
    const isOpen = isBefore || status === CheckedIn;

    return [
      ...item(this.isDoctor && status === Completed, 'VISITS.EDIT', 'pi-file-edit', () => this.openVisit()),
      ...item(this.isDoctor && status === WithDoctor, 'APPOINTMENTS.COMPLETE', 'pi-check', () => this.run('complete')),
      ...item(!!fkPatientId, 'PATIENTS.OPEN_FILE', 'pi-folder-open', () => this.router.navigate(['/dashboard/patients', fkPatientId])),
      ...item(!!fkPatientId && paymentStatus === PaymentStatus.Unpaid && status !== Cancelled && status !== NoShow, 'APPOINTMENTS.COLLECT_FEE', 'pi-wallet',
        () => this.collectFee()),
      ...item(isOpen, isUrgent ? 'APPOINTMENTS.NOT_URGENT' : 'APPOINTMENTS.MAKE_URGENT', 'pi-bolt',
        () => this.send(this.appointmentService.setUrgent(id, !isUrgent))),
      ...item(isBefore, 'COMMON.EDIT', 'pi-pencil', () => this.dialogs.editBooking(this.appointment())),
      ...item(isOpen && !!fkPatientId, 'APPOINTMENTS.CHANGE_PATIENT', 'pi-user-edit', () => this.dialogs.changePatient(this.appointment())),
      ...item((status === Confirmed && !this.isFuture()) || status === CheckedIn, 'APPOINTMENTS.STATUS_NO_SHOW', 'pi-user-minus',
        () => this.ask('APPOINTMENTS.NO_SHOW_CONFIRM', 'APPOINTMENTS.STATUS_NO_SHOW', 'no-show')),
      ...item(isOpen, 'APPOINTMENTS.CANCEL_BOOKING', 'pi-times-circle',
        () => this.ask('APPOINTMENTS.CANCEL_CONFIRM', 'APPOINTMENTS.CANCEL_BOOKING', 'cancel')),
    ];
  });

  protected run(action: AppointmentAction): void {
    const { id, fkPatientId } = this.appointment();
    const request = this.appointmentService.changeStatus(id, action);
    // The clinic says who the patient is before they join the queue
    if (action === 'check-in' && !fkPatientId) {
      this.send(this.bookingPatient.choosePatient(this.appointment()).pipe(switchMap((isChosen) => (isChosen ? request : EMPTY))));
      return;
    }
    // Starting the examination opens the page that it is written in
    if (action === 'start-exam' && this.isDoctor) this.send(request.pipe(tap(() => this.openVisit())));
    else this.send(request);
  }

  protected openVisit(): void {
    this.router.navigate(['/dashboard/visits', this.appointment().id]);
  }

  private collectFee(): void {
    const { id, patientName, feeAmount, paymentMethod } = this.appointment();
    this.dialogs.collectFee({ appointmentId: id, patientName: patientName ?? '', amount: feeAmount ?? 0, paymentMethod });
  }

  private ask(message: string, confirmText: string, action: AppointmentAction): void {
    this.confirmation
      .open({ messages: [message], confirmText, cancelText: 'COMMON.BACK', danger: true })
      .afterClosed()
      .pipe(filter((result) => result === DIALOG_ENUM.OK))
      .subscribe(() => this.run(action));
  }

  // The list is loaded again after a refusal too: someone else may have changed the appointment
  private send(request: Observable<unknown>): void {
    this.busy.set(true);
    request.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => this.finish('success', 'APPOINTMENTS.UPDATED'),
      error: (error) => this.finish('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'), getPatientInExam(error)),
    });
  }

  private finish(severity: 'success' | 'error', text: string, patientName = ''): void {
    this.toast.show(severity, text, undefined, undefined, { patientName });
    this.changed.emit();
  }
}
