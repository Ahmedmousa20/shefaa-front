import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { AdminPlan } from '@/models/admin/admin-plan';
import { DayCountPipe } from '@/pipes/day-count.pipe';
import { LocaleNamePipe } from '@/pipes/locale-name.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { PlanDurationPipe } from '@/pipes/plan-duration.pipe';
import { AdminPlanService } from '@/services/admin/admin-plan.service';
import { BreedCrumbComponent } from '@/shared/breed-crumb/breed-crumb.component';
import { PlanModalComponent } from './plan-modal/plan-modal.component';

// The subscription plans with their price, length and limits
@Component({
  selector: 'app-admin-plans-list',
  imports: [TableModule, TranslatePipe, BreedCrumbComponent, DayCountPipe, LocaleNamePipe, LocaleNumberPipe, PlanDurationPipe],
  templateUrl: './admin-plans-list.component.html',
  styleUrl: './admin-plans-list.component.scss',
})
export class AdminPlansListComponent extends BaseListComponent<AdminPlan, PlanModalComponent, AdminPlanService, object> {
  service = inject(AdminPlanService);
  filterModel = {};
  override dialogSize = { width: '100%', maxWidth: '720px' };

  override initListComponent(): void {}

  override openDialog(model: AdminPlan): void {
    this.openBaseDialog(PlanModalComponent as any, model, model.isNew ? ViewModeEnum.CREATE : ViewModeEnum.EDIT);
  }

  protected add(): void {
    this.openDialog(new AdminPlan());
  }

  protected limits(plan: AdminPlan): (number | null | undefined)[] {
    return [plan.branchesLimit, plan.assistantsLimit, plan.whatsAppMessagesLimit, plan.automationsLimit, plan.patientsLimit];
  }

  protected override getBreadcrumbKeys() { return [{ labelKey: 'ADMIN.PLANS' }]; }
}
