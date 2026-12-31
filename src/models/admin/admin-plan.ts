import { Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { PlanDurationUnit } from '@/enums/plan-duration-unit.enum';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { notBlank, wholeNumber } from '@/utils/validators';

const MAX_NUMBER = 1_000_000;

// Left empty, it means no limit
const limit = (value: number | null | undefined, min: number, max = MAX_NUMBER) => [value ?? null, [Validators.min(min), Validators.max(max), wholeNumber]];

export class AdminPlan extends BaseCrudModel<AdminPlan, any> implements SubscriptionPlanInfo {
  override $$__service_name__$$ = 'AdminPlanService';
  declare name: string;
  declare nameAr: string;
  declare price: number;
  declare durationValue?: number | null;
  declare durationUnit?: PlanDurationUnit | null;
  declare branchesLimit?: number | null;
  declare assistantsLimit?: number | null;
  declare patientsLimit?: number | null;
  declare whatsAppMessagesLimit?: number | null;
  declare automationsLimit?: number | null;
  // Only the trial has it
  declare trialDays?: number | null;
  declare isActive: boolean;
  // computed
  declare doctorsCount: number;

  get isNew(): boolean {
    return this.id === undefined;
  }

  get isTrial(): boolean {
    return this.id === SubscriptionPlan.Trial;
  }

  // The id of the trial is 0, so the usual check takes it for a new plan
  override save(): Observable<AdminPlan> {
    return this.isNew ? this.create() : this.update();
  }

  buildForm() {
    return {
      nameAr: [this.nameAr, [Validators.required, notBlank, Validators.maxLength(100)]],
      name: [this.name, [Validators.required, notBlank, Validators.maxLength(100)]],
      ...(this.isTrial ? this.trialControls() : this.paidControls()),
      // Sign-up gives every clinic its first branch
      branchesLimit: limit(this.branchesLimit, 1),
      assistantsLimit: limit(this.assistantsLimit, 0),
      whatsAppMessagesLimit: limit(this.whatsAppMessagesLimit, 0),
      automationsLimit: limit(this.automationsLimit, 0, 100),
      patientsLimit: limit(this.patientsLimit, 1),
    };
  }

  private trialControls() {
    return { trialDays: [this.trialDays, [Validators.required, Validators.min(1), Validators.max(365), wholeNumber]] };
  }

  private paidControls() {
    return {
      price: [this.price, [Validators.required, Validators.min(0.01), Validators.max(MAX_NUMBER)]],
      durationValue: [this.durationValue ?? 1, [Validators.required, Validators.min(1), wholeNumber]],
      durationUnit: [this.durationUnit ?? PlanDurationUnit.Month, Validators.required],
      isActive: [this.isActive ?? true],
    };
  }
}
