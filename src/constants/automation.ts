import { AutomationOffsetUnit, AutomationTrigger } from '@/enums/automation.enum';
import { VisitType } from '@/enums/visit-type.enum';

// Which bookings a rule works for
export const AUTOMATION_VISIT_TYPES: Record<VisitType, { label: string }> = {
  [VisitType.Consultation]: { label: 'AUTOMATION.TYPE_VISIT' },
  [VisitType.FollowUp]: { label: 'AUTOMATION.TYPE_CONSULTATION' },
};

export const AUTOMATION_TRIGGERS: Record<AutomationTrigger, { label: string; icon: string }> = {
  [AutomationTrigger.BookingReceived]: { label: 'AUTOMATION.ON_RECEIVED', icon: 'pi-calendar-plus' },
  [AutomationTrigger.BookingConfirmed]: { label: 'AUTOMATION.ON_CONFIRMED', icon: 'pi-calendar' },
  [AutomationTrigger.BeforeAppointment]: { label: 'AUTOMATION.BEFORE', icon: 'pi-clock' },
  [AutomationTrigger.AfterVisit]: { label: 'AUTOMATION.AFTER_VISIT', icon: 'pi-heart' },
};

// The API takes from 15 minutes to 30 days before
export const AUTOMATION_UNITS: Record<AutomationOffsetUnit, { label: string; min: number; max: number }> = {
  [AutomationOffsetUnit.Minute]: { label: 'AUTOMATION.MINUTE', min: 15, max: 30 * 24 * 60 },
  [AutomationOffsetUnit.Hour]: { label: 'AUTOMATION.HOUR', min: 1, max: 30 * 24 },
  [AutomationOffsetUnit.Day]: { label: 'AUTOMATION.DAY', min: 1, max: 30 },
};
