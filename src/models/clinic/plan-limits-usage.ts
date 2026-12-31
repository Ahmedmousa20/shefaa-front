import { SubscriptionStatus } from '@/enums/subscription-status.enum';
import { PlanDuration } from './subscription-plan-info';

// limit is missing when the plan has no limit for it
export interface PlanLimitUsage {
  used: number;
  limit?: number | null;
}

export interface PlanLimitsUsage extends PlanDuration {
  plan: number;
  planName: string;
  planNameAr: string;
  price: number;
  status: SubscriptionStatus;
  expiresAt?: string;
  isExpired: boolean;
  branches: PlanLimitUsage;
  assistants: PlanLimitUsage;
  patients: PlanLimitUsage;
  whatsAppMessages: PlanLimitUsage;
  automations: PlanLimitUsage;
}
