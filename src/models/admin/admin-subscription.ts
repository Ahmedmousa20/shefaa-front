import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { SubscriptionStatus } from '@/enums/subscription-status.enum';

export class AdminSubscription extends BaseCrudModel<AdminSubscription, any> {
  override $$__service_name__$$ = 'AdminSubscriptionService';
  declare fkDoctorId: number;
  declare doctorName: string;
  declare doctorEmail: string;
  // The id of the plan
  declare plan: number;
  declare status: SubscriptionStatus;
  declare hasReceipt: boolean;
  // What the receipt pays for, until the review
  declare requestedPlan?: number;
  declare paymentMethod?: string;
  declare activatedAt?: string;
  declare expiresAt?: string;
}
