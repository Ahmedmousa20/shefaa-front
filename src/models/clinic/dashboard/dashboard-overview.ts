import type { Appointment } from '@/models/clinic/appointment';
import type { BookingTrend } from '@/models/clinic/dashboard/booking-trend';

// The API sends the KPI numbers as text
export interface KpiCard {
  label: string;
  value: string;
  subValue1Label?: string;
  subValue1?: string;
  subValue2Label?: string;
  subValue2?: string;
  sparklineData?: number[];
}

export class DashboardOverview {
  // subValue1 = examined, subValue2 = remaining
  declare todayAppointments: KpiCard;
  // subValue1 = new this month, subValue2 = returning
  declare totalPatients: KpiCard;
  // subValue1 = online, subValue2 = phone and walk-in
  declare newBookings: KpiCard;
  // subValue1 = collected, subValue2 = uncollected
  declare todayRevenue: KpiCard;
  declare bookingTrend: BookingTrend[];
  declare appointmentDistribution: { month: string; bookingsCount: number }[];
  declare revenue: { amount: number; percentage: number };
  declare nextAppointment?: Appointment;
  declare patientGrowth: {
    newPatientsThisMonth: number;
    totalPatients: number;
    followUpRatio: number;
    growthPercentage: number;
  };
  declare pendingConfirmationCount: number;
  declare quickStats: {
    followUpRatio: number;
    onlineBookingPercentage: number;
    noShowPercentage: number;
    uncollectedToday: number;
    remindersIn24Hours: number;
    whatsAppMessagesThisMonth: number;
  };
  declare todayAppointmentsList: Appointment[];
}
