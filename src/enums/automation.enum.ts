export enum AutomationTrigger {
  BookingReceived = 0,
  BookingConfirmed = 1,
  BeforeAppointment = 2,
  AfterVisit = 3,
}

export enum AutomationOffsetUnit {
  Minute = 0,
  Hour = 1,
  Day = 2,
}

// What Meta said about the text of a rule
export enum WhatsAppTemplateStatus {
  NotSubmitted = 0,
  Pending = 1,
  Approved = 2,
  Rejected = 3,
}
