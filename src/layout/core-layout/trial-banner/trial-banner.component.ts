import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DayCountPipe } from '@/pipes/day-count.pipe';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { UsageMeterComponent } from '@/shared/usage-meter/usage-meter.component';

@Component({
  selector: 'app-trial-banner',
  imports: [RouterLink, TranslatePipe, DayCountPipe, UsageMeterComponent],
  templateUrl: './trial-banner.component.html',
  styleUrl: './trial-banner.component.scss',
})
export class TrialBannerComponent {
  protected readonly plan = inject(PlanUsageService);

  protected readonly visible = computed(() => this.plan.isTrial() || this.plan.isExpired());
}
