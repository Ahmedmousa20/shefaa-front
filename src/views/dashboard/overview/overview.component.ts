import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Skeleton } from 'primeng/skeleton';
import { startWith } from 'rxjs';
import { DashboardOverview } from '@/models/clinic/dashboard/dashboard-overview';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { DashboardService } from '@/services/clinic/dashboard.service';
import { SharedService } from '@/services/shared.service';
import { PublicUrlService } from '@/services/shared/public-url.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { BarChartComponent } from '@/shared/bar-chart/bar-chart.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { GrowthChipComponent } from '@/shared/growth-chip/growth-chip.component';
import { KpiCardComponent } from '@/shared/kpi-card/kpi-card.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { growth, ratio } from '@/utils/percent';
import { BookingTrendComponent } from './booking-trend/booking-trend.component';
import { OverviewPanelComponent } from './overview-panel/overview-panel.component';
import { PendingBookingsComponent } from './pending-bookings/pending-bookings.component';
import { QuickStatsComponent } from './quick-stats/quick-stats.component';
import { RecentActivityComponent } from './recent-activity/recent-activity.component';
import { TodayAppointmentsComponent } from './today-appointments/today-appointments.component';
import { TodayScheduleComponent } from './today-schedule/today-schedule.component';

@Component({
  selector: 'app-overview',
  imports: [
    RouterLink, TranslatePipe, LocaleNumberPipe, Skeleton,
    BarChartComponent, EmptyStateComponent, GrowthChipComponent, KpiCardComponent, PageHeaderComponent,
    BookingTrendComponent, OverviewPanelComponent, PendingBookingsComponent, QuickStatsComponent,
    RecentActivityComponent, TodayAppointmentsComponent, TodayScheduleComponent,
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
})
export class OverviewComponent implements OnInit {
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
  private publicUrl = inject(PublicUrlService);
  private toast = inject(ToastService);
  private translate = inject(TranslateService);
  protected readonly dialogs = inject(ClinicDialogsService);

  private readonly user = toSignal(this.authService.user$);
  private readonly languageChange = toSignal(this.translate.onLangChange.pipe(startWith(null)));

  protected readonly data = signal<DashboardOverview | null>(null);
  protected readonly failed = signal(false);
  protected readonly copied = signal(false);

  protected readonly greeting = computed(() => {
    this.languageChange();
    const isMorning = new Date().getHours() < 12;
    return this.translate.instant(isMorning ? 'DASHBOARD.GREETING_AM' : 'DASHBOARD.GREETING_PM', {
      // Isolated, so an Arabic name doesn't reorder an English sentence
      name: `\u2068${this.user()?.displayName ?? ''}\u2069`,
    });
  });

  protected readonly returningPatients = computed(() => {
    const patients = this.data()?.patients;
    return patients ? patients.total - patients.newThisMonth : 0;
  });
  protected readonly otherBookings = computed(() => {
    const bookings = this.data()?.bookings;
    return bookings ? bookings.thisMonth - bookings.onlineThisMonth : 0;
  });
  protected readonly followUpRatio = computed(() => {
    const bookings = this.data()?.bookings;
    return bookings ? ratio(bookings.followUpsThisMonth, bookings.thisMonth) : 0;
  });
  protected readonly revenueGrowth = computed(() => {
    const revenue = this.data()?.revenue;
    return revenue ? growth(revenue.thisMonth, revenue.lastMonth) : null;
  });
  protected readonly patientGrowth = computed(() => {
    const patients = this.data()?.patients;
    return patients ? growth(patients.newThisMonth, patients.newLastMonth) : null;
  });
  protected readonly hasRevenue = computed(() => this.data()?.revenue.monthly.some((point) => point.value > 0));
  protected readonly hasBookings = computed(() => this.data()?.bookings.monthly.some((point) => point.value > 0));

  constructor() {
    inject(SharedService).clinicDataSaved$.pipe(takeUntilDestroyed()).subscribe(() => this.load());
  }

  ngOnInit(): void {
    this.load();
  }

  // Numbers already on the screen stay there while they are renewed
  protected load(): void {
    this.failed.set(false);
    this.dashboardService.getOverview().subscribe({
      next: (overview) => this.data.set(overview),
      error: () => (this.data() ? this.toast.show('error', 'COMMON.LOAD_FAILED') : this.failed.set(true)),
    });
  }

  protected async copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.publicUrl.pageUrl(this.user()?.slug ?? ''));
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      this.toast.show('error', 'AUTH.COPY_FAILED');
    }
  }
}
