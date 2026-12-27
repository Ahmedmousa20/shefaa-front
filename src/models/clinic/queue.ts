import type { Appointment } from '@/models/clinic/appointment';

// The answer of GET /appointments/queue/today
export interface TodayQueue {
  withDoctor: Appointment[];
  waiting: Appointment[];
  expected: Appointment[];
  completed: Appointment[];
}

// The answer of GET /appointments/waiting-screen
export interface WaitingScreen {
  doctorName?: string;
  currentPatientName?: string;
  currentQueueNumber?: number;
  nextPatientName?: string;
  nextQueueNumber?: number;
  waitingCount: number;
}
