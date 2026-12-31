import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { SubscriptionReviewModalComponent } from './subscription-review-modal/subscription-review-modal.component';
import { TrialDaysModalComponent } from './trial-days-modal/trial-days-modal.component';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionStatus } from '@/enums/subscription-status.enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { AdminPlan } from '@/models/admin/admin-plan';
import { AdminSubscription } from '@/models/admin/admin-subscription';
import { AdminSubscriptionFilter } from '@/models/admin/admin-filters';
import { AdminPlanService } from '@/services/admin/admin-plan.service';
import { AdminSubscriptionService } from '@/services/admin/admin-subscription.service';
import { DayCountPipe } from '@/pipes/day-count.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNamePipe } from '@/pipes/locale-name.pipe';
import { TrialService } from '@/services/public/trial.service';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-admin-subscriptions-list',
  imports: [CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, Select, TranslateModule, DayCountPipe, LocaleDatePipe, LocaleNamePipe, BreedCrumbComponent],
  templateUrl: './admin-subscriptions-list.component.html',
  styleUrl: './admin-subscriptions-list.component.scss',
})
export class AdminSubscriptionsListComponent extends BaseListComponent<AdminSubscription, SubscriptionReviewModalComponent, AdminSubscriptionService, AdminSubscriptionFilter> {
  service = inject(AdminSubscriptionService);
  private planService = inject(AdminPlanService);
  filterModel = new AdminSubscriptionFilter();
  protected readonly trialDays = inject(TrialService).days;
  private readonly plans = signal<AdminPlan[]>([]);
  statusOptions: { label: string; value: number }[] = [];

  override initListComponent(): void {
    this.fillStatusOptions();
    // Without the plans the list still shows everything else
    this.planService.load().subscribe({ next: (plans) => this.plans.set(plans), error: () => {} });
  }

  override openDialog(model: AdminSubscription): void {
    this.openBaseDialog(SubscriptionReviewModalComponent as any, model, ViewModeEnum.EDIT, { plans: this.plans() });
  }

  protected planOf({ plan }: AdminSubscription): AdminPlan | undefined {
    return this.plans().find(({ id }) => id === plan);
  }

  protected isTrial(subscription: AdminSubscription): boolean {
    return subscription.plan === SubscriptionPlan.Trial && subscription.status !== SubscriptionStatus.Cancelled;
  }

  // Without a subscription it changes the default for new doctors
  protected editTrial(subscription: AdminSubscription | null): void {
    this.openBaseDialog(TrialDaysModalComponent as any, subscription as any, ViewModeEnum.EDIT);
  }

  protected override listenToLanguageChanges(): void {
    this.fillStatusOptions();
  }

  private fillStatusOptions(): void {
    this.statusOptions = [0, 1, 2, 3, 4].map((value) => ({
      label: this.translateService.instant('ADMIN.STATUS_' + value),
      value,
    }));
  }

  protected override getBreadcrumbKeys() { return [{ labelKey: 'ADMIN.SUBSCRIPTIONS' }]; }
}
