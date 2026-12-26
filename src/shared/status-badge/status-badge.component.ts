import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AppointmentStatus } from '@/enums/appointment-status.enum';

const VIEWS: Record<AppointmentStatus, { label: string; tone: string }> = {
  [AppointmentStatus.Pending]: { label: 'APPOINTMENTS.STATUS_PENDING', tone: 'warning' },
  [AppointmentStatus.Confirmed]: { label: 'APPOINTMENTS.STATUS_CONFIRMED', tone: 'info' },
  [AppointmentStatus.CheckedIn]: { label: 'APPOINTMENTS.STATUS_CHECKED_IN', tone: 'brand' },
  [AppointmentStatus.WithDoctor]: { label: 'APPOINTMENTS.STATUS_WITH_DOCTOR', tone: 'brand' },
  [AppointmentStatus.Completed]: { label: 'APPOINTMENTS.STATUS_COMPLETED', tone: 'success' },
  [AppointmentStatus.Cancelled]: { label: 'APPOINTMENTS.STATUS_CANCELLED', tone: 'danger' },
  [AppointmentStatus.NoShow]: { label: 'APPOINTMENTS.STATUS_NO_SHOW', tone: 'danger' },
};

// The status of an appointment, with the same colour and name everywhere
@Component({
  selector: 'app-status-badge',
  imports: [TranslatePipe],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  readonly status = input.required<AppointmentStatus>();
  protected readonly view = computed(() => VIEWS[this.status()]);
}
