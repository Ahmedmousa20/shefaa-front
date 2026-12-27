import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { addDays, clinicToday } from '@/utils/clinic-day';

export type AppointmentScope = 'day' | 'upcoming' | 'previous';

export class AppointmentFilter {
  // Part of the patient's name or mobile number
  search?: string;
  patientId?: number;
  statuses?: AppointmentStatus[];
  // "yyyy-MM-dd", both included
  fromDate?: string;
  toDate?: string;

  static of(scope: AppointmentScope, day = clinicToday()): AppointmentFilter {
    const range = {
      day: { fromDate: day, toDate: day },
      upcoming: { fromDate: addDays(clinicToday(), 1) },
      previous: { toDate: addDays(clinicToday(), -1) },
    }[scope];
    return Object.assign(new AppointmentFilter(), range);
  }
}
