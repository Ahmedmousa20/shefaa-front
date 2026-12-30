import { Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { AppointmentAction, AppointmentService } from '@/services/clinic/appointment.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { getApiErrorKey } from '@/utils/api-response';
import { ChoosePatientComponent } from '../../appointments/choose-patient/choose-patient.component';
import { OverviewPanelComponent } from '../overview-panel/overview-panel.component';

// Online bookings the clinic has to accept or decline
@Component({
  selector: 'app-pending-bookings',
  imports: [RouterLink, TranslatePipe, LocaleDatePipe, LocaleNumberPipe, LocaleTimePipe, EmptyStateComponent, ChoosePatientComponent, OverviewPanelComponent],
  templateUrl: './pending-bookings.component.html',
  styleUrl: './pending-bookings.component.scss',
})
export class PendingBookingsComponent {
  readonly appointments = input.required<Appointment[]>();
  readonly count = input.required<number>();
  readonly changed = output<void>();

  private appointmentService = inject(AppointmentService);
  private confirmation = inject(ConfirmationService);
  private toast = inject(ToastService);

  protected readonly visitType = VisitType;
  protected readonly busyId = signal<number | null>(null);

  protected askToDecline(appointment: Appointment): void {
    this.confirmation
      .open({ messages: ['APPOINTMENTS.DECLINE_CONFIRM'], confirmText: 'APPOINTMENTS.DECLINE', danger: true })
      .afterClosed()
      .subscribe((result) => {
        if (result === DIALOG_ENUM.OK) this.change(appointment, 'cancel');
      });
  }

  protected change(appointment: Appointment, action: AppointmentAction): void {
    this.busyId.set(appointment.id);
    this.appointmentService.changeStatus(appointment.id, action).subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.show('success', action === 'confirm' ? 'APPOINTMENTS.CONFIRMED_DONE' : 'APPOINTMENTS.DECLINED_DONE');
        this.changed.emit();
      },
      error: (error) => {
        this.busyId.set(null);
        this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
        // Someone else may have answered it already
        this.changed.emit();
      },
    });
  }
}
