import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DashboardOverview } from '@/models/clinic/dashboard/dashboard-overview';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { ratio } from '@/utils/percent';

interface QuickStat {
  label: string;
  icon: string;
  value: number;
  percent?: boolean;
  unit?: string;
}

@Component({
  selector: 'app-quick-stats',
  imports: [TranslatePipe, LocaleNumberPipe],
  templateUrl: './quick-stats.component.html',
  styleUrl: './quick-stats.component.scss',
})
export class QuickStatsComponent {
  readonly data = input.required<DashboardOverview>();
  readonly followUpRatio = input.required<number>();

  protected readonly stats = computed<QuickStat[]>(() => {
    const { bookings, today, remindersLast24Hours, whatsAppMessagesThisMonth } = this.data();
    // Of the visits that were due, not of the bookings still ahead
    const noShows = ratio(bookings.noShowsThisMonth, bookings.noShowsThisMonth + bookings.completedThisMonth);
    return [
      { label: 'DASHBOARD.FOLLOWUP_RATIO', icon: 'pi-replay', value: this.followUpRatio(), percent: true },
      { label: 'DASHBOARD.NO_SHOW_PCT', icon: 'pi-user-minus', value: noShows, percent: true },
      { label: 'DASHBOARD.ONLINE_BOOKING_PCT', icon: 'pi-globe', value: ratio(bookings.onlineThisMonth, bookings.thisMonth), percent: true },
      { label: 'DASHBOARD.UNCOLLECTED_TODAY', icon: 'pi-credit-card', value: today.uncollected, unit: 'COMMON.EGP' },
      { label: 'DASHBOARD.REMINDERS_24H', icon: 'pi-stopwatch', value: remindersLast24Hours },
      { label: 'DASHBOARD.WA_THIS_MONTH', icon: 'pi-comment', value: whatsAppMessagesThisMonth },
    ];
  });
}
