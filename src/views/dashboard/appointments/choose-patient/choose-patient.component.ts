import { Component, computed, inject, input, output, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { Appointment } from '@/models/clinic/appointment';
import { BookingPatientService } from '@/services/clinic/booking-patient.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { getApiErrorKey } from '@/utils/api-response';

// Shows on an online booking whose mobile is registered under another name, until the clinic says who the patient is
@Component({
  selector: 'app-choose-patient',
  imports: [TranslatePipe],
  template: `
    @if (isWaiting()) {
      <button type="button" class="status-badge warning mt-1 cursor-pointer" [disabled]="busy()" (click)="choose()">
        <i class="pi pi-exclamation-triangle text-[0.625rem]" aria-hidden="true"></i>{{ 'BOOKING.CHOOSE_PATIENT' | translate }}
      </button>
    }
  `,
})
export class ChoosePatientComponent {
  readonly appointment = input.required<Appointment>();
  readonly changed = output<void>();

  private bookingPatient = inject(BookingPatientService);
  private toast = inject(ToastService);

  protected readonly busy = signal(false);
  protected readonly isWaiting = computed(() => {
    const { fkPatientId, status } = this.appointment();
    return !fkPatientId && (status === AppointmentStatus.Pending || status === AppointmentStatus.Confirmed);
  });

  protected choose(): void {
    this.busy.set(true);
    this.bookingPatient.choosePatient(this.appointment()).subscribe({
      next: (isChosen) => {
        this.busy.set(false);
        if (!isChosen) return;
        this.toast.show('success', 'APPOINTMENTS.UPDATED');
        this.changed.emit();
      },
      error: (error) => {
        this.busy.set(false);
        this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
        // Someone else may have answered it already
        this.changed.emit();
      },
    });
  }
}
