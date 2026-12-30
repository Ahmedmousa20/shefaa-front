import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { PaymentStatus } from '@/enums/payment-status.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';
import { AppointmentActionsComponent } from '../../appointments/appointment-actions/appointment-actions.component';
import { ChoosePatientComponent } from '../../appointments/choose-patient/choose-patient.component';

// One patient in a column of the queue
@Component({
  selector: 'app-queue-card',
  imports: [TranslatePipe, LocaleNumberPipe, LocaleTimePipe, StatusBadgeComponent, AppointmentActionsComponent, ChoosePatientComponent],
  templateUrl: './queue-card.component.html',
  styleUrl: './queue-card.component.scss',
})
export class QueueCardComponent {
  readonly appointment = input.required<Appointment>();
  readonly patientInExam = input<string>();
  readonly changed = output<void>();

  protected readonly visitType = VisitType;
  protected readonly paymentStatus = PaymentStatus;
  protected readonly isWithDoctor = computed(() => this.appointment().status === AppointmentStatus.WithDoctor);
}
