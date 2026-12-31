import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DayCountPipe } from '@/pipes/day-count.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';

// One small line on every page of the doctor: when the trial or the plan ends
@Component({
  selector: 'app-subscription-notice',
  imports: [RouterLink, TranslatePipe, DayCountPipe, LocaleDatePipe],
  templateUrl: './subscription-notice.component.html',
  styleUrl: './subscription-notice.component.scss',
})
export class SubscriptionNoticeComponent {
  protected readonly plan = inject(PlanUsageService);
}
