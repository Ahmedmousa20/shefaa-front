import { SubscriptionPlan } from '@/enums/subscription-plan.enum';

// A plan as the API stores it. A missing limit means no limit.
export interface SubscriptionPlanInfo {
  id: SubscriptionPlan;
  name: string;
  nameAr: string;
  priceMonthly: number;
  priceAnnual?: number | null;
  branchesLimit?: number | null;
  assistantsLimit?: number | null;
  patientsLimit?: number | null;
  whatsAppMessagesLimit?: number | null;
}
