import { PlanDurationUnit } from '@/enums/plan-duration-unit.enum';

// How long one payment lasts. The trial has none.
export interface PlanDuration {
  durationValue?: number | null;
  durationUnit?: PlanDurationUnit | null;
}

// A plan as the API stores it. A missing limit means no limit.
export interface SubscriptionPlanInfo extends PlanDuration {
  id: number;
  name: string;
  nameAr: string;
  price: number;
  branchesLimit?: number | null;
  assistantsLimit?: number | null;
  patientsLimit?: number | null;
  whatsAppMessagesLimit?: number | null;
  automationsLimit?: number | null;
}
