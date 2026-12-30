import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@/services/auth/auth.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { SegmentedComponent, SegmentedOption } from '@/shared/segmented/segmented.component';
import { clinicToday } from '@/utils/clinic-day';
import { AccountsDayComponent } from './accounts-day/accounts-day.component';
import { AccountsMonthComponent } from './accounts-month/accounts-month.component';
import { AccountsPatientsComponent } from './accounts-patients/accounts-patients.component';

type AccountsTab = 'day' | 'month' | 'patients';

// The doctor sees the money of a day, of a month, and of each patient. An assistant sees the patients only.
@Component({
  selector: 'app-accounts',
  imports: [
    RouterLink, TranslatePipe, PageHeaderComponent, SegmentedComponent,
    AccountsDayComponent, AccountsMonthComponent, AccountsPatientsComponent,
  ],
  templateUrl: './accounts.component.html',
  styleUrl: './accounts.component.scss',
})
export class AccountsComponent {
  private router = inject(Router);
  private planUsage = inject(PlanUsageService);
  protected readonly dialogs = inject(ClinicDialogsService);
  protected readonly isDoctor = inject(AuthService).isDoctor();

  // The tab and the day are in the address, so coming back from a patient opens the same view
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });
  protected readonly tab = computed<AccountsTab>(() =>
    this.isDoctor ? ((this.params().get('tab') as AccountsTab | null) ?? 'day') : 'patients'
  );
  protected readonly day = computed(() => this.params().get('day') ?? clinicToday());
  protected readonly month = computed(() => this.day().slice(0, 7));

  protected readonly locked = this.planUsage.isTrial;
  protected readonly tabs: SegmentedOption<AccountsTab>[] = [
    { label: 'ACCOUNTS.DAY', value: 'day' },
    { label: 'ACCOUNTS.MONTH', value: 'month' },
    { label: 'ACCOUNTS.PATIENTS', value: 'patients' },
  ];

  protected show(tab: AccountsTab, day = this.day()): void {
    this.router.navigate([], { queryParams: { tab, day }, replaceUrl: true });
  }
}
