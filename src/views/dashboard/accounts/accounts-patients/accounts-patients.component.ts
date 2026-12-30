import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { catchError, combineLatest, EMPTY, merge, startWith, Subject, switchMap } from 'rxjs';
import { PatientBalance } from '@/models/clinic/account';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AccountService, BalanceQuery } from '@/services/clinic/account.service';
import { SharedService } from '@/services/shared.service';
import { LanguageService } from '@/services/shared/language.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { SearchBoxComponent } from '@/shared/search-box/search-box.component';
import { SegmentedComponent, SegmentedOption } from '@/shared/segmented/segmented.component';

// Charged, paid and remaining for each patient, the largest debt first
@Component({
  selector: 'app-accounts-patients',
  imports: [RouterLink, TranslatePipe, PaginatorModule, LocaleNumberPipe, EmptyStateComponent, SearchBoxComponent, SegmentedComponent],
  templateUrl: './accounts-patients.component.html',
  styleUrl: './accounts-patients.component.scss',
})
export class AccountsPatientsComponent {
  private accountService = inject(AccountService);
  protected readonly language = inject(LanguageService);

  protected readonly query = signal<BalanceQuery>({ search: '', onlyOwing: true, pageNumber: 1, pageSize: 10 });
  protected readonly balances = signal<PaginatedList<PatientBalance> | null>(null);
  protected readonly failed = signal(false);
  protected readonly reload$ = new Subject<void>();
  protected readonly first = computed(() => (this.query().pageNumber - 1) * this.query().pageSize);

  protected readonly groups: SegmentedOption<boolean>[] = [
    { label: 'ACCOUNTS.OWING', value: true },
    { label: 'COMMON.ALL', value: false },
  ];

  constructor() {
    const refresh$ = merge(this.reload$, inject(SharedService).clinicDataSaved$).pipe(startWith(undefined));
    combineLatest([toObservable(this.query), refresh$])
      .pipe(
        switchMap(([query]) =>
          this.accountService.getBalances(query).pipe(
            catchError(() => {
              this.failed.set(true);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((balances) => {
        this.failed.set(false);
        this.balances.set(balances);
      });
  }

  // A new search or filter starts from the first page
  protected filter(changes: Partial<BalanceQuery>): void {
    this.query.update((query) => ({ ...query, ...changes, pageNumber: 1 }));
  }

  protected turnPage({ page, rows }: PaginatorState): void {
    this.query.update((query) => ({ ...query, pageNumber: (page ?? 0) + 1, pageSize: rows ?? query.pageSize }));
  }
}
