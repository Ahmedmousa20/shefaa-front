import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { DashboardOverview } from '@/models/clinic/dashboard/dashboard-overview';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';
import { ratio } from '@/utils/percent';
import { OverviewPanelComponent } from '../overview-panel/overview-panel.component';

// The next appointment, the head of the queue and the progress of the day
@Component({
  selector: 'app-today-schedule',
  imports: [RouterLink, TranslatePipe, LocaleNumberPipe, LocaleTimePipe, StatusBadgeComponent, OverviewPanelComponent],
  templateUrl: './today-schedule.component.html',
  styleUrl: './today-schedule.component.scss',
})
export class TodayScheduleComponent {
  readonly today = input.required<DashboardOverview['today']>();
  readonly next = input<Appointment>();
  readonly upcoming = input.required<Appointment[]>();

  protected readonly dialogs = inject(ClinicDialogsService);
  protected readonly visitType = VisitType;
  protected readonly progress = computed(() => ratio(this.today().completed, this.today().total));
}
