import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { AppointmentInterceptor } from '@/model-interceptors/clinic/appointment.interceptor';
import { toTimeInput } from '@/utils/time';

const { send, receive } = new AppointmentInterceptor();

@InterceptModel({ send, receive })
export class Appointment extends BaseCrudModel<Appointment, any, number> {
  override $$__service_name__$$ = 'AppointmentService';
  fkPatientId!: number;
  fkBranchId!: number;
  fkDoctorId!: number;
  appointmentDate!: string;
  // "HH:mm:ss"
  timeSlot!: string;
  visitType!: number;
  bookingSource!: number;
  paymentMethod!: number;
  paymentStatus!: number;
  status!: number;
  isUrgent!: boolean;
  queueNumber?: number;
  notes?: string;
  feeAmount?: number;
  creationDate!: string;
  // On create the API finds the patient by mobile, or adds a new one, from these two
  patientName?: string;
  patientMobile?: string;
  // joined
  branchName?: string;

  buildForm(): any {
    // The API does not return the patient's mobile, so it is asked for only on create
    const required = this.id ? [] : [Validators.required];
    return {
      patientName: [this.patientName, [...required, Validators.maxLength(200)]],
      patientMobile: [this.patientMobile, [...required, Validators.maxLength(20)]],
      fkBranchId: [this.fkBranchId ?? null, [Validators.required]],
      // "yyyy-MM-dd" and "HH:mm", as the date and time inputs need
      appointmentDate: [this.appointmentDate?.slice(0, 10) ?? '', [Validators.required]],
      timeSlot: [toTimeInput(this.timeSlot), [Validators.required]],
      visitType: [this.visitType ?? 0],
      bookingSource: [this.bookingSource ?? 2],
      paymentMethod: [this.paymentMethod ?? 0],
      notes: [this.notes],
    };
  }
}
