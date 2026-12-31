import { Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize, forkJoin } from 'rxjs';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionStatus } from '@/enums/subscription-status.enum';
import { PaymentAccount } from '@/models/clinic/payment-account';
import { Subscription } from '@/models/clinic/subscription';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { LocaleNamePipe } from '@/pipes/locale-name.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { PlanDurationPipe } from '@/pipes/plan-duration.pipe';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { SubscriptionService } from '@/services/clinic/subscription.service';
import { ConfigService } from '@/services/config.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { CopyButtonComponent } from '@/shared/copy-button/copy-button.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { PlanPickerComponent } from './plan-picker/plan-picker.component';
import { ReceiptPickerComponent } from './receipt-picker/receipt-picker.component';

// The doctor chooses a plan, transfers its price and sends the receipt. The team activates the plan.
@Component({
  selector: 'app-upgrade',
  imports: [
    TranslatePipe, LocaleNamePipe, LocaleNumberPipe, PlanDurationPipe, CopyButtonComponent, EmptyStateComponent, ListSkeletonComponent,
    PageHeaderComponent, SegmentedComponent, PlanPickerComponent, ReceiptPickerComponent,
  ],
  templateUrl: './upgrade.component.html',
  styleUrl: './upgrade.component.scss',
})
export class UpgradeComponent {
  private subscriptions = inject(SubscriptionService);
  private toast = inject(ToastService);
  private planUsage = inject(PlanUsageService);

  protected readonly plans = signal<SubscriptionPlanInfo[]>([]);
  protected readonly accounts = signal<PaymentAccount[]>([]);
  protected readonly current = signal<Subscription | null>(null);
  protected readonly loaded = signal(false);
  protected readonly failed = signal(false);

  protected readonly planId = signal<number>(SubscriptionPlan.Starter);
  protected readonly method = signal<string>('');
  protected readonly receipt = signal<File | null>(null);
  protected readonly receiptMissing = signal(false);
  protected readonly sending = signal(false);

  protected readonly plan = computed(() => this.plans().find(({ id }) => id === this.planId()));
  protected readonly account = computed(() => this.accounts().find(({ method }) => method === this.method()));
  protected readonly methods = computed(() => this.accounts().map(({ method }) => ({ label: `SUBSCRIPTION.${method === 'instapay' ? 'INSTAPAY' : 'VODAFONE_CASH'}`, value: method as string })));
  protected readonly isPending = computed(() => this.current()?.status === SubscriptionStatus.PendingReview);
  protected readonly paidPlan = computed(() => {
    const current = this.current();
    return current && current.plan !== SubscriptionPlan.Trial ? current.plan : null;
  });
  // What the clinic has and the chosen plan has no room for
  protected readonly tooSmall = computed(() => {
    const usage = this.planUsage.usage();
    const plan = this.plan();
    if (!usage || !plan) return false;
    return usage.branches.used > (plan.branchesLimit ?? Infinity) || usage.assistants.used > (plan.assistantsLimit ?? Infinity)
      || usage.automations.used > (plan.automationsLimit ?? Infinity);
  });
  protected readonly supportUrl: string | null;

  constructor() {
    const support = inject(ConfigService).CONFIG.SUPPORT_WHATSAPP;
    this.supportUrl = support ? `https://wa.me/${support}` : null;
    this.load();
    // The admin may have changed the limits since the page was opened
    this.planUsage.refresh();
  }

  protected load(): void {
    this.failed.set(false);
    forkJoin({ plans: this.subscriptions.loadPlans(), accounts: this.subscriptions.loadPaymentAccounts(), current: this.subscriptions.loadCurrent() }).subscribe({
      next: ({ plans, accounts, current }) => {
        this.plans.set(plans);
        this.accounts.set(accounts);
        this.method.set(accounts[0]?.method ?? '');
        this.current.set(current);
        // The trial and a plan that was hidden aren't in the list
        const wanted = current?.requestedPlan ?? current?.plan;
        this.planId.set((plans.find(({ id }) => id === wanted) ?? plans[0])?.id);
        this.loaded.set(true);
      },
      error: () => this.failed.set(true),
    });
  }

  protected send(): void {
    const receipt = this.receipt();
    this.receiptMissing.set(!receipt);
    if (!receipt || !this.plan() || !this.account() || this.sending()) return;

    this.sending.set(true);
    this.subscriptions
      .sendReceipt(receipt, { plan: this.planId(), paymentMethod: this.method() })
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: () => {
          this.receipt.set(null);
          this.toast.show('success', 'SUBSCRIPTION.RECEIPT_SENT');
          this.refresh();
        },
        error: (error) => {
          const key = getApiErrorKey(error, 'COMMON.ERROR_OCCURRED');
          this.toast.show('error', key);
          // Sent from another tab
          if (key === 'PLAN.ALREADY_PENDING') this.refresh();
        },
      });
  }

  private refresh(): void {
    this.planUsage.refresh();
    this.subscriptions.loadCurrent().subscribe({ next: (current) => this.current.set(current), error: () => this.failed.set(true) });
  }
}
