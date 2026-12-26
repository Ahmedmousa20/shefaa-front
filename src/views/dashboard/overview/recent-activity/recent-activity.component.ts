import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DashboardActivity } from '@/models/clinic/dashboard/dashboard-overview';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';
import { OverviewPanelComponent } from '../overview-panel/overview-panel.component';

// The appointments that were booked or changed last
@Component({
  selector: 'app-recent-activity',
  imports: [TranslatePipe, LocaleDatePipe, EmptyStateComponent, StatusBadgeComponent, OverviewPanelComponent],
  templateUrl: './recent-activity.component.html',
  styleUrl: './recent-activity.component.scss',
})
export class RecentActivityComponent {
  readonly activity = input.required<DashboardActivity[]>();
}
