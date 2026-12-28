import { Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PaginatorModule } from 'primeng/paginator';
import { filter, forkJoin, switchMap, takeUntil } from 'rxjs';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { MESSAGE_STATUSES, MESSAGE_TYPES, messageTypeLabel } from '@/constants/whatsapp-messages';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { WhatsAppAccountProblem } from '@/enums/whatsapp-account-problem.enum';
import { WhatsAppMessageType } from '@/enums/whatsapp-message-type.enum';
import { WhatsAppMessageFilter } from '@/models/clinic/filters/whatsapp-message-filter';
import { WhatsAppAccount } from '@/models/clinic/whatsapp/whatsapp-account';
import { WhatsAppMessage } from '@/models/clinic/whatsapp/whatsapp-message';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { WhatsAppAccountService } from '@/services/clinic/whatsapp-account.service';
import { WhatsAppService } from '@/services/clinic/whatsapp.service';
import { SharedService } from '@/services/shared.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { SegmentedComponent, SegmentedOption } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';

const DAY = 24 * 60 * 60 * 1000;

const PROBLEMS: Record<WhatsAppAccountProblem, { badge: string; label: string; hint: string }> = {
  [WhatsAppAccountProblem.Link]: { badge: 'danger', label: 'WHATSAPP.LINK_ENDED', hint: 'WHATSAPP.LINK_ENDED_HINT' },
  [WhatsAppAccountProblem.Payment]: { badge: 'warning', label: 'WHATSAPP.NO_PAYMENT', hint: 'WHATSAPP.NO_PAYMENT_HINT' },
  [WhatsAppAccountProblem.Restricted]: { badge: 'danger', label: 'WHATSAPP.RESTRICTED', hint: 'WHATSAPP.RESTRICTED_HINT' },
};

// The clinic's own number, and the log of every message that went out from it
@Component({
  selector: 'app-whatsapp',
  imports: [TranslatePipe, PaginatorModule, LocaleDatePipe, LocaleNumberPipe, EmptyStateComponent, PageHeaderComponent, SegmentedComponent],
  templateUrl: './whatsapp.component.html',
  styleUrl: './whatsapp.component.scss',
})
export class WhatsappComponent extends BaseListComponent<WhatsAppMessage, never, WhatsAppService, WhatsAppMessageFilter> {
  override service = inject(WhatsAppService);
  private accountService = inject(WhatsAppAccountService);
  private sharedService = inject(SharedService);
  private toast = inject(ToastService);
  protected dialogs = inject(ClinicDialogsService);

  override filterModel = new WhatsAppMessageFilter();
  protected readonly type = signal<WhatsAppMessageType | null>(null);
  protected readonly status = signal('');

  protected readonly account = signal<WhatsAppAccount | null>(null);
  protected readonly accountFailed = signal(false);
  protected readonly usage = signal<{ sent: number; limit?: number | null } | null>(null);
  private readonly counts = signal<{ messageType: WhatsAppMessageType; count: number }[]>([]);

  protected readonly problem = computed(() => {
    const problem = this.account()?.problem;
    return problem === undefined ? null : PROBLEMS[problem];
  });
  // The link has an end date with some configurations of Meta, and a new one takes the clinic a minute
  protected readonly endsSoon = computed(() => {
    const end = this.account()?.tokenExpiresAt;
    return !!end && new Date(end).getTime() - Date.now() < 14 * DAY;
  });
  protected readonly canLink = computed(() => {
    const account = this.account();
    return !!account?.isAvailable && (!account.displayNumber || account.problem === WhatsAppAccountProblem.Link || this.endsSoon());
  });

  protected readonly total = computed(() => this.counts().reduce((sum, { count }) => sum + count, 0));
  // Only the types that the log has
  protected readonly types = computed<SegmentedOption<WhatsAppMessageType | null>[]>(() => [
    { label: 'COMMON.ALL', value: null, count: this.total() },
    ...MESSAGE_TYPES.flatMap(({ value, label }) => {
      const count = this.counts().find(({ messageType }) => messageType === value)?.count;
      return count ? [{ value, label, count }] : [];
    }),
  ]);
  protected readonly statuses: SegmentedOption<string>[] = [
    { label: 'COMMON.ALL', value: '' },
    ...['sent', 'delivered', 'read', 'failed'].map((value) => ({ value, label: MESSAGE_STATUSES[value].label })),
  ];
  protected readonly statusOf = MESSAGE_STATUSES;
  protected readonly typeLabel = messageTypeLabel;

  override initListComponent(): void {
    this.loadAccount();
    this.reloadLog();
    this.sharedService.clinicDataSaved$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.loadAccount();
      this.reloadLog();
    });
  }

  override openDialog(): void {}

  protected get isFiltered(): boolean {
    return this.type() !== null || !!this.status();
  }

  protected applyFilters(): void {
    this.filterModel = { messageType: this.type() ?? undefined, status: this.status() };
    this.search();
  }

  protected loadAccount(): void {
    this.accountFailed.set(false);
    this.accountService.get().pipe(takeUntil(this.destroy$)).subscribe({
      next: (account) => this.account.set(account),
      error: () => this.accountFailed.set(true),
    });
  }

  protected reloadLog(): void {
    this.reloadList();
    this.loadSummary();
  }

  private loadSummary(): void {
    forkJoin([this.service.getCounts(), this.service.getUsage()]).pipe(takeUntil(this.destroy$)).subscribe({
      next: ([counts, usage]) => {
        this.counts.set(counts);
        this.usage.set(usage);
      },
      // The list says that the load failed
      error: () => {},
    });
  }

  protected clear(): void {
    this.confirmService
      .open({ messages: ['MESSAGES.CLEAR_CONFIRM'], confirmText: 'MESSAGES.CLEAR', cancelText: 'COMMON.BACK', danger: true })
      .afterClosed()
      .pipe(filter((result) => result === DIALOG_ENUM.OK), switchMap(() => this.service.clear()))
      .subscribe({
        next: () => {
          this.toast.show('success', 'MESSAGES.CLEARED');
          this.type.set(null);
          this.status.set('');
          this.applyFilters();
          this.loadSummary();
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }

  protected unlink(): void {
    this.confirmService
      .open({ messages: ['WHATSAPP.UNLINK_CONFIRM'], confirmText: 'WHATSAPP.UNLINK', cancelText: 'COMMON.BACK', danger: true })
      .afterClosed()
      .pipe(filter((result) => result === DIALOG_ENUM.OK), switchMap(() => this.accountService.disconnect()))
      .subscribe({
        next: () => {
          this.toast.show('success', 'WHATSAPP.UNLINKED');
          this.loadAccount();
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }
}
