// The body of POST /public/bookings (PublicBookingModel in the API)
export interface PublicBooking {
  patientName: string;
  patientMobile: string;
  branchId: number;
  // "yyyy-MM-dd"
  appointmentDate: string;
  // "HH:mm:ss": use toTimeSpan() on a value of the slots end point
  timeSlot: string;
  // VisitType enum
  visitType: number;
}
