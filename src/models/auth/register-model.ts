// The body of POST /auth/register (RegisterModel in the API)
export interface RegisterModel {
  displayName: string;
  specialtyId: number;
  mobile: string;
  email: string;
  password: string;
  whatsappOptIn: boolean;

  clinicName: string | null;
  address: string | null;
  cityId: number | null;
  yearsOfExperience: number;
  consultationFee: number;
  followupFee: number;
  workingDays: RegisterWorkingDayModel[];

  slug: string;
  // PageTemplate enum
  pageTemplate: number;
}

export interface RegisterWorkingDayModel {
  // 0 = Saturday ... 6 = Friday
  dayOfWeek: number;
  isActive: boolean;
  // "05:00 PM"
  fromTime: string;
  toTime: string;
}
