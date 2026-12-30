import { PaymentMethod } from '@/enums/payment-method.enum';
import { VisitType } from '@/enums/visit-type.enum';

// Dates are "yyyy-MM-dd". A visit fee has an appointmentId and a visitType; any other work has a chargeId and a title.
export interface AccountCharge {
  chargeId?: number;
  appointmentId?: number;
  patientId: number;
  patientName: string;
  title?: string;
  visitType?: VisitType;
  date: string;
  amount: number;
  paid: number;
  remaining: number;
  // Only for a visit fee: the method chosen when booking
  paymentMethod?: PaymentMethod;
  notes?: string;
  payments: AccountPayment[];
}

export interface AccountPayment {
  // Left out for a visit fee
  paymentId?: number;
  // Only for a visit fee
  appointmentId?: number;
  patientId: number;
  patientName: string;
  title?: string;
  visitType?: VisitType;
  date: string;
  amount: number;
  paymentMethod: PaymentMethod;
  hasAttachment: boolean;
  notes?: string;
}

// charged is the work of the day, received is the money that came in on it
export interface AccountDay {
  date: string;
  visitFees: number;
  otherCharges: number;
  charged: number;
  receivedCash: number;
  receivedElectronic: number;
  received: number;
}

export interface AccountDayDetails {
  totals: AccountDay;
  charges: AccountCharge[];
  payments: AccountPayment[];
}

export interface AccountDebt {
  remaining: number;
  patientsCount: number;
}

export interface PatientBalance {
  patientId: number;
  patientName: string;
  patientMobile: string;
  charged: number;
  paid: number;
  remaining: number;
}

export interface PatientAccount extends PatientBalance {
  charges: AccountCharge[];
}

export interface SaveCharge {
  patientId?: number;
  title: string;
  amount: number;
  date: string;
  notes?: string | null;
  paidNow?: number;
  paymentMethod?: PaymentMethod;
  // The name of the uploaded transfer file
  attachment?: string;
}

export interface SavePayment {
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  attachment?: string;
  notes?: string | null;
}

// A visit fee that is about to be collected
export interface VisitFee {
  appointmentId: number;
  patientName: string;
  amount: number;
  paymentMethod: PaymentMethod;
}

// What the charge form starts with: a charge to edit, or the patient of a new one
export interface ChargeFormData {
  charge?: AccountCharge;
  patient?: { id: number; name: string };
}
