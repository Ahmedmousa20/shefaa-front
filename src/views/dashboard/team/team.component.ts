import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, filter, merge, startWith, Subject, switchMap } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { Assistant } from '@/models/clinic/assistant/assistant';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AssistantService } from '@/services/clinic/assistant.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { SharedService } from '@/services/shared.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { getApiErrorKey } from '@/utils/api-response';

// The assistants of the clinic. A plan without assistants shows a locked card instead.
@Component({
  selector: 'app-team',
  imports: [
    RouterLink, TranslatePipe, LocaleDatePipe, LocaleNumberPipe,
    EmptyStateComponent, ListSkeletonComponent, PageHeaderComponent,
  ],
  templateUrl: './team.component.html',
  styleUrl: './team.component.scss',
})
export class TeamComponent {
  private assistantService = inject(AssistantService);
  private confirmation = inject(ConfirmationService);
  private planUsage = inject(PlanUsageService);
  private toast = inject(ToastService);
  protected readonly dialogs = inject(ClinicDialogsService);

  protected readonly assistants = signal<Assistant[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly limit = computed(() => this.planUsage.usage()?.assistants);
  // Assistants saved under an earlier plan stay reachable
  protected readonly locked = computed(() => this.limit()?.limit === 0 && this.assistants()?.length === 0);
  protected readonly reload$ = new Subject<void>();

  constructor() {
    // The admin may have changed the limit since the page was opened
    this.planUsage.refresh();
    merge(this.reload$, inject(SharedService).clinicDataSaved$)
      .pipe(
        startWith(null),
        switchMap(() =>
          this.assistantService.load().pipe(
            catchError(() => {
              this.failed.set(true);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((assistants) => {
        this.failed.set(false);
        this.assistants.set(assistants);
      });
  }

  protected remove(assistant: Assistant): void {
    this.confirmation
      .open({ messages: ['TEAM.DELETE_CONFIRM'], confirmText: 'COMMON.DELETE', cancelText: 'COMMON.BACK', danger: true })
      .afterClosed()
      .pipe(
        filter((result) => result === DIALOG_ENUM.OK),
        switchMap(() => this.assistantService.delete(assistant.id))
      )
      .subscribe({
        next: () => {
          this.toast.show('success', 'TEAM.DELETED');
          this.planUsage.refresh();
          this.reload$.next();
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }
}
