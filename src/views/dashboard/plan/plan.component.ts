import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DayCountPipe } from '@/pipes/day-count.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNamePipe } from '@/pipes/locale-name.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { PlanDurationPipe } from '@/pipes/plan-duration.pipe';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { UsageMeterComponent } from '@/shared/usage-meter/usage-meter.component';

// What the doctor's plan includes, how much of it is used and when it ends
@Component({
  selector: 'app-plan',
  imports: [
    RouterLink, TranslatePipe, DayCountPipe, LocaleDatePipe, LocaleNamePipe, LocaleNumberPipe, PlanDurationPipe,
    EmptyStateComponent, ListSkeletonComponent, PageHeaderComponent, UsageMeterComponent,
  ],
  templateUrl: './plan.component.html',
})
export class PlanComponent {
  protected readonly plan = inject(PlanUsageService);

  constructor() {
    // The admin may have changed the plan since the dashboard was opened
    this.plan.refresh();
  }
}
