import { SubscriptionStatus } from '@/enums/subscription-status.enum';

export class AdminDoctorFilter {
  // The name, the email or the mobile
  search?: string;
  fkSpecialtyId?: number;
  isActive?: boolean;
}

export class AdminSubscriptionFilter {
  // The name or the email of the doctor
  search?: string;
  status?: SubscriptionStatus;
}

export class AdminCityFilter {
  name?: string;
  fkGovernorateId?: number;
  isActive?: boolean;
}

export class AdminSpecialtyFilter {
  name?: string;
  isActive?: boolean;
}

export class AdminDrugFilter {
  // The Arabic, the English or the generic name
  name?: string;
  isActive?: boolean;
}

export class AdminDemoRequestFilter {
  // The name or the mobile
  search?: string;
  isContacted?: boolean;
}
