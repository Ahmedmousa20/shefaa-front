import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, filter, startWith, Subject, merge, switchMap } from 'rxjs';
import { WEEK_DAYS } from '@/constants/week-days';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { Branch } from '@/models/clinic/branch';
import { WorkingDay } from '@/models/clinic/working-day';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { BranchService } from '@/services/clinic/branch.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { SharedService } from '@/services/shared.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { LanguageService } from '@/services/shared/language.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { getApiErrorKey } from '@/utils/api-response';

// The branches of the clinic with their fees, hours and bookings of today
@Component({
  selector: 'app-branches-list',
  imports: [TranslatePipe, LocaleNumberPipe, LocaleTimePipe, EmptyStateComponent, ListSkeletonComponent, PageHeaderComponent],
  templateUrl: './branches-list.component.html',
  styleUrl: './branches-list.component.scss',
})
export class BranchesListComponent {
  private branchService = inject(BranchService);
  private confirmation = inject(ConfirmationService);
  private language = inject(LanguageService);
  private planUsage = inject(PlanUsageService);
  private toast = inject(ToastService);
  protected readonly dialogs = inject(ClinicDialogsService);

  protected readonly branches = signal<Branch[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly dayNames = WEEK_DAYS;
  protected readonly reload$ = new Subject<void>();

  constructor() {
    merge(this.reload$, inject(SharedService).clinicDataSaved$)
      .pipe(
        startWith(null),
        switchMap(() =>
          this.branchService.load().pipe(
            catchError(() => {
              this.failed.set(true);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((branches) => {
        this.failed.set(false);
        this.branches.set(branches);
      });
  }

  protected place({ cityName, cityNameAr, address }: Branch): string {
    const city = this.language.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? cityNameAr : cityName;
    return [city, address].filter(Boolean).join(' — ');
  }

  // The week starts on Sunday in the design and ends on Saturday
  protected days(branch: Branch): WorkingDay[] {
    return [...(branch.workingDays ?? [])].sort((a, b) => ((a.dayOfWeek + 6) % 7) - ((b.dayOfWeek + 6) % 7));
  }

  protected remove(branch: Branch): void {
    this.confirmation
      .open({ messages: ['BRANCHES.DELETE_CONFIRM'], confirmText: 'COMMON.DELETE', cancelText: 'COMMON.BACK', danger: true })
      .afterClosed()
      .pipe(
        filter((result) => result === DIALOG_ENUM.OK),
        switchMap(() => this.branchService.delete(branch.id))
      )
      .subscribe({
        next: () => {
          this.toast.show('success', 'BRANCHES.DELETED');
          this.planUsage.refresh();
          this.reload$.next();
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }
}
