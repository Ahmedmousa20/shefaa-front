import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DashboardOverview } from '@/models/clinic/dashboard/dashboard-overview';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { BarChartComponent } from '@/shared/bar-chart/bar-chart.component';
import { GrowthChipComponent } from '@/shared/growth-chip/growth-chip.component';
import { growth } from '@/utils/percent';
import { OverviewPanelComponent } from '../overview-panel/overview-panel.component';

@Component({
  selector: 'app-booking-trend',
  imports: [TranslatePipe, LocaleNumberPipe, BarChartComponent, GrowthChipComponent, OverviewPanelComponent],
  templateUrl: './booking-trend.component.html',
  styleUrl: './booking-trend.component.scss',
})
export class BookingTrendComponent {
  readonly bookings = input.required<DashboardOverview['bookings']>();
  readonly pendingCount = input.required<number>();

  protected readonly monthGrowth = computed(() => growth(this.bookings().thisMonth, this.bookings().lastMonth));
  protected readonly hasBookings = computed(() => this.bookings().daily.some((point) => point.value > 0));
}
