import { Component, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, combineLatest, EMPTY, merge, startWith, Subject, switchMap } from 'rxjs';
import { AccountDay } from '@/models/clinic/account';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AccountService } from '@/services/clinic/account.service';
import { SharedService } from '@/services/shared.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { KpiCardComponent } from '@/shared/kpi-card/kpi-card.component';
import { addDays } from '@/utils/clinic-day';

// The days of one month ("yyyy-MM") that have any money. A day opens its details.
@Component({
  selector: 'app-accounts-month',
  imports: [TranslatePipe, LocaleDatePipe, LocaleNumberPipe, EmptyStateComponent, KpiCardComponent],
  templateUrl: './accounts-month.component.html',
  styleUrl: './accounts-month.component.scss',
})
export class AccountsMonthComponent {
  private accountService = inject(AccountService);

  readonly month = input.required<string>();
  readonly monthPicked = output<string>();
  readonly dayPicked = output<string>();

  protected readonly days = signal<AccountDay[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly reload$ = new Subject<void>();

  // The latest day first
  protected readonly latestFirst = computed(() => [...(this.days() ?? [])].reverse());
  protected readonly visitFees = computed(() => this.sum((day) => day.visitFees));
  protected readonly otherCharges = computed(() => this.sum((day) => day.otherCharges));
  protected readonly receivedCash = computed(() => this.sum((day) => day.receivedCash));
  protected readonly receivedElectronic = computed(() => this.sum((day) => day.receivedElectronic));

  constructor() {
    const refresh$ = merge(this.reload$, inject(SharedService).clinicDataSaved$).pipe(startWith(undefined));
    combineLatest([toObservable(this.month), refresh$])
      .pipe(
        switchMap(([month]) =>
          this.accountService.getMonth(month).pipe(
            catchError(() => {
              this.failed.set(true);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((days) => {
        this.failed.set(false);
        this.days.set(days);
      });
  }

  protected previous(): void {
    this.monthPicked.emit(addDays(`${this.month()}-01`, -1).slice(0, 7));
  }

  protected next(): void {
    this.monthPicked.emit(addDays(`${this.month()}-01`, 31).slice(0, 7));
  }

  private sum(amount: (day: AccountDay) => number): number {
    return (this.days() ?? []).reduce((total, day) => total + amount(day), 0);
  }
}
