import type { AppointmentStatus } from '@/enums/appointment-status.enum';
import type { Appointment } from '@/models/clinic/appointment';

// The answer of GET /dashboard/overview
export interface DashboardOverview {
  today: {
    total: number;
    completed: number;
    remaining: number;
    waiting: number;
    collected: number;
    uncollected: number;
  };
  patients: { total: number; newThisMonth: number; newLastMonth: number };
  bookings: {
    thisMonth: number;
    lastMonth: number;
    onlineThisMonth: number;
    followUpsThisMonth: number;
    completedThisMonth: number;
    noShowsThisMonth: number;
    daily: DashboardPoint[];
    monthly: DashboardPoint[];
  };
  revenue: { thisMonth: number; lastMonth: number; monthly: DashboardPoint[] };
  nextAppointment?: Appointment;
  upcomingToday: Appointment[];
  pendingOnline: Appointment[];
  pendingOnlineCount: number;
  activity: DashboardActivity[];
  remindersLast24Hours: number;
  whatsAppMessagesThisMonth: number;
}

export interface DashboardPoint {
  // "yyyy-MM-dd": the day, or the first day of the month
  date: string;
  value: number;
}

export interface DashboardActivity {
  appointmentId: number;
  patientName?: string;
  status: AppointmentStatus;
  isNew: boolean;
  date: string;
}
