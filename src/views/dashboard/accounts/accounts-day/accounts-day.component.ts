import { Component, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, combineLatest, EMPTY, forkJoin, merge, startWith, Subject, switchMap } from 'rxjs';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { AccountDayDetails, AccountDebt } from '@/models/clinic/account';
import { ChargeNamePipe } from '@/pipes/charge-name.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AccountService } from '@/services/clinic/account.service';
import { PaymentAttachmentService } from '@/services/clinic/payment-attachment.service';
import { SharedService } from '@/services/shared.service';
import { DayStepperComponent } from '@/shared/day-stepper/day-stepper.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { KpiCardComponent } from '@/shared/kpi-card/kpi-card.component';

// One day: the work done on it, the money received on it, and what is left on the patients
@Component({
  selector: 'app-accounts-day',
  imports: [RouterLink, TranslatePipe, ChargeNamePipe, LocaleNumberPipe, DayStepperComponent, EmptyStateComponent, KpiCardComponent],
  templateUrl: './accounts-day.component.html',
  styleUrl: './accounts-day.component.scss',
})
export class AccountsDayComponent {
  private accountService = inject(AccountService);

  protected readonly attachments = inject(PaymentAttachmentService);

  readonly day = input.required<string>();
  readonly dayPicked = output<string>();

  protected readonly details = signal<AccountDayDetails | null>(null);
  protected readonly debt = signal<AccountDebt | null>(null);
  protected readonly failed = signal(false);
  protected readonly reload$ = new Subject<void>();
  protected readonly paymentMethod = PaymentMethod;

  // The debt of all the patients, split into this day's work and the rest
  protected readonly dayDebt = computed(() => (this.details()?.charges ?? []).reduce((sum, charge) => sum + charge.remaining, 0));
  protected readonly olderDebt = computed(() => (this.debt()?.remaining ?? 0) - this.dayDebt());

  constructor() {
    const refresh$ = merge(this.reload$, inject(SharedService).clinicDataSaved$).pipe(startWith(undefined));
    combineLatest([toObservable(this.day), refresh$])
      .pipe(
        switchMap(([day]) =>
          forkJoin({ details: this.accountService.getDay(day), debt: this.accountService.getDebt() }).pipe(
            catchError(() => {
              this.failed.set(true);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe(({ details, debt }) => {
        this.failed.set(false);
        this.details.set(details);
        this.debt.set(debt);
      });
  }
}
