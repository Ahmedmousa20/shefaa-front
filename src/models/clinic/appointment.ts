import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { AbstractControl, Validators } from '@angular/forms';
import { BookingSource } from '@/enums/booking-source.enum';
import { PaymentStatus } from '@/enums/payment-status.enum';
import { InterceptModel } from 'cast-response';
import { AppointmentInterceptor } from '@/model-interceptors/clinic/appointment.interceptor';
import { clinicToday } from '@/utils/clinic-day';
import { mobileNumber, notBlank } from '@/utils/validators';

const { send, receive } = new AppointmentInterceptor();

@InterceptModel({ send, receive })
export class Appointment extends BaseCrudModel<Appointment, any, number> {
  override $$__service_name__$$ = 'AppointmentService';
  fkPatientId!: number;
  fkBranchId!: number;
  fkDoctorId!: number;
  appointmentDate!: string;
  // "HH:mm:ss". Empty only while adding a walk-in without a time.
  timeSlot!: string | null;
  // False for a walk-in without a time
  reservesSlot?: boolean;
  visitType!: number;
  bookingSource!: number;
  paymentMethod!: number;
  paymentStatus!: number;
  status!: number;
  isUrgent!: boolean;
  queueNumber?: number;
  notes?: string;
  feeAmount?: number;
  // Only when saving: the name of the uploaded transfer file
  paymentAttachment?: string;
  hasPaymentAttachment?: boolean;
  creationDate!: string;
  // On create without fkPatientId, the API finds the patient or adds a new one from these two
  patientName?: string;
  patientMobile?: string;
  // Only on create
  whatsappOptIn?: boolean;
  // Only on create: a new patient, even if the mobile belongs to someone else too
  isNewPatient?: boolean;
  // joined
  branchName?: string;

  buildForm(): any {
    return {
      patientName: [this.patientName, [Validators.required, notBlank, Validators.minLength(2), Validators.maxLength(200)]],
      patientMobile: [this.patientMobile, [Validators.required, mobileNumber]],
      fkBranchId: [this.fkBranchId ?? null, [Validators.required]],
      appointmentDate: [this.appointmentDate?.slice(0, 10) ?? clinicToday(), [Validators.required]],
      timeSlot: [this.reservesSlot === false ? null : (this.timeSlot ?? null), [timeUnlessWalkIn]],
      visitType: [this.visitType ?? 0],
      bookingSource: [this.bookingSource ?? BookingSource.WalkIn],
      paymentMethod: [this.paymentMethod ?? 0],
      paymentStatus: [this.paymentStatus ?? PaymentStatus.Unpaid],
      isUrgent: [this.isUrgent ?? false],
      whatsappOptIn: [false],
      notes: [this.notes, [Validators.maxLength(1000)]],
    };
  }
}

// Only a walk-in who joins today's queue can go without a time
function timeUnlessWalkIn(control: AbstractControl) {
  const booking = control.parent?.getRawValue();
  const isOptional = booking?.bookingSource === BookingSource.WalkIn && booking.appointmentDate === clinicToday();
  return control.value || isOptional ? null : { required: true };
}
