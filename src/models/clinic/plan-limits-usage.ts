import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionStatus } from '@/enums/subscription-status.enum';

// limit is missing when the plan has no limit for it
export interface PlanLimitUsage {
  used: number;
  limit?: number | null;
}

export interface PlanLimitsUsage {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  expiresAt?: string;
  isExpired: boolean;
  branches: PlanLimitUsage;
  assistants: PlanLimitUsage;
  patients: PlanLimitUsage;
  whatsAppMessages: PlanLimitUsage;
}
