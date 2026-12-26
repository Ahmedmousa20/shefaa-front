import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PaymentStatus } from '@/enums/payment-status.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';

@Component({
  selector: 'app-today-appointments',
  imports: [RouterLink, TranslatePipe, LocaleNumberPipe, LocaleTimePipe, EmptyStateComponent, StatusBadgeComponent],
  templateUrl: './today-appointments.component.html',
  styleUrl: './today-appointments.component.scss',
})
export class TodayAppointmentsComponent {
  readonly appointments = input.required<Appointment[]>();
  // How many are left today, when the list shows only the first ones
  readonly total = input.required<number>();
  readonly add = output<void>();

  protected readonly visitType = VisitType;
  protected readonly paymentStatus = PaymentStatus;
}
