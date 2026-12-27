import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionStatus } from '@/enums/subscription-status.enum';

export class AdminSubscription extends BaseCrudModel<AdminSubscription, any> {
  override $$__service_name__$$ = 'AdminSubscriptionService';
  declare fkDoctorId: number;
  declare doctorName: string;
  declare doctorEmail: string;
  declare plan: SubscriptionPlan;
  // 0 = monthly, 1 = annual
  declare billingCycle: number;
  declare status: SubscriptionStatus;
  declare hasReceipt: boolean;
  // What the receipt pays for, until the review
  declare requestedPlan?: SubscriptionPlan;
  declare requestedBillingCycle?: number;
  declare paymentMethod?: string;
  declare activatedAt?: string;
  declare expiresAt?: string;
}
