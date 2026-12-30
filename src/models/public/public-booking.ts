// The body of POST /public/bookings (PublicBookingModel in the API)
export interface PublicBooking {
  patientName: string;
  patientMobile: string;
  branchId: number;
  // "yyyy-MM-dd"
  appointmentDate: string;
  // "HH:mm:ss": use toTimeSpan() on a value of the slots end point. Null for a day without a time.
  timeSlot: string | null;
  // VisitType enum
  visitType: number;
  whatsappOptIn: boolean;
}

// What the patient sees after booking (PublicBookingResultModel in the API)
export interface PublicBookingResult {
  appointmentDate: string;
  timeSlot?: string;
  visitType: number;
  // AppointmentStatus enum
  status: number;
  feeAmount?: number;
}
