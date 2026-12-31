import { Component, input, model } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleNamePipe } from '@/pipes/locale-name.pipe';
import { PlanDurationPipe } from '@/pipes/plan-duration.pipe';

// The plans with their prices and limits, as the API stores them
@Component({
  selector: 'app-plan-picker',
  imports: [TranslatePipe, LocaleNamePipe, LocaleNumberPipe, PlanDurationPipe],
  templateUrl: './plan-picker.component.html',
  styleUrl: './plan-picker.component.scss',
})
export class PlanPickerComponent {
  readonly plans = input.required<SubscriptionPlanInfo[]>();
  // The plan the clinic pays for now
  readonly paidPlan = input<number | null>(null);
  readonly planId = model.required<number>();

  protected limits(plan: SubscriptionPlanInfo): { label: string; value?: number | null }[] {
    return [
      { label: 'SUBSCRIPTION.BRANCHES_LABEL', value: plan.branchesLimit },
      { label: 'SUBSCRIPTION.ASSISTANTS_LABEL', value: plan.assistantsLimit },
      { label: 'SUBSCRIPTION.WA_MONTHLY', value: plan.whatsAppMessagesLimit },
      { label: 'SUBSCRIPTION.AUTOMATIONS_LABEL', value: plan.automationsLimit },
      { label: 'SUBSCRIPTION.PATIENTS_LABEL', value: plan.patientsLimit },
    ];
  }
}
