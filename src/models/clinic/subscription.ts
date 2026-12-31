import { BaseCrudModel } from '@/abstracts/base-crud-model';

export class Subscription extends BaseCrudModel<Subscription, any, number> {
  override $$__service_name__$$ = 'SubscriptionService';
  fkDoctorId!: number;
  // The id of the plan
  plan!: number;
  // 0 = trial, 1 = active, 2 = pending review, 3 = expired, 4 = cancelled
  status!: number;
  hasReceipt!: boolean;
  // What the uploaded receipt pays for, until the review
  requestedPlan?: number;
  requestedPlanName?: string;
  requestedPlanNameAr?: string;
  // "instapay", "vodafone_cash"
  paymentMethod?: string;
  // The last receipt was turned down, and no other one was sent since
  receiptRejectedAt?: string;
  activatedAt?: string;
  expiresAt?: string;
  creationDate!: string;
  // computed
  branchesUsed!: number;
  branchesLimit!: number;
  assistantsUsed!: number;
  assistantsLimit!: number;

  buildForm(): any {
    return {
      plan: [this.plan ?? 0],
      paymentMethod: [this.paymentMethod],
    };
  }
}
