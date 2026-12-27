import { Component, input, model } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BillingCycle } from '@/enums/billing-cycle.enum';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';

// The plans with their prices and limits, as the API stores them
@Component({
  selector: 'app-plan-picker',
  imports: [TranslatePipe, LocaleNumberPipe, SegmentedComponent],
  templateUrl: './plan-picker.component.html',
  styleUrl: './plan-picker.component.scss',
})
export class PlanPickerComponent {
  readonly plans = input.required<SubscriptionPlanInfo[]>();
  // The plan the clinic pays for now
  readonly paidPlan = input<SubscriptionPlan | null>(null);
  readonly planId = model.required<SubscriptionPlan>();
  readonly cycle = model.required<BillingCycle>();

  protected readonly cycles = [
    { label: 'COMMON.MONTHLY', value: BillingCycle.Monthly },
    { label: 'COMMON.ANNUAL', value: BillingCycle.Annual },
  ];

  protected isAnnual(): boolean {
    return this.cycle() === BillingCycle.Annual;
  }

  protected price(plan: SubscriptionPlanInfo): number | null {
    return (this.isAnnual() ? plan.priceAnnual : plan.priceMonthly) ?? null;
  }

  protected limits(plan: SubscriptionPlanInfo): { label: string; value?: number | null }[] {
    return [
      { label: 'SUBSCRIPTION.BRANCHES_LABEL', value: plan.branchesLimit },
      { label: 'SUBSCRIPTION.ASSISTANTS_LABEL', value: plan.assistantsLimit },
      { label: 'SUBSCRIPTION.WA_MONTHLY', value: plan.whatsAppMessagesLimit },
    ];
  }
}
