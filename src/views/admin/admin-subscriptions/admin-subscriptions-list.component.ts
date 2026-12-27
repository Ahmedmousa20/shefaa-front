import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { SubscriptionReviewModalComponent } from './subscription-review-modal/subscription-review-modal.component';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { AdminSubscription } from '@/models/admin/admin-subscription';
import { AdminSubscriptionFilter } from '@/models/admin/admin-filters';
import { AdminSubscriptionService } from '@/services/admin/admin-subscription.service';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-admin-subscriptions-list',
  imports: [CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, Select, TranslateModule, LocaleDatePipe, BreedCrumbComponent],
  templateUrl: './admin-subscriptions-list.component.html',
  styleUrl: './admin-subscriptions-list.component.scss',
})
export class AdminSubscriptionsListComponent extends BaseListComponent<AdminSubscription, SubscriptionReviewModalComponent, AdminSubscriptionService, AdminSubscriptionFilter> {
  service = inject(AdminSubscriptionService);
  filterModel = new AdminSubscriptionFilter();
  statusOptions: { label: string; value: number }[] = [];

  override initListComponent(): void {
    this.fillStatusOptions();
  }

  override openDialog(model: AdminSubscription): void {
    this.openBaseDialog(SubscriptionReviewModalComponent as any, model, ViewModeEnum.EDIT);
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
