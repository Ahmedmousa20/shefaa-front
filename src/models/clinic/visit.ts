import { InterceptModel } from 'cast-response';
import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { VisitType } from '@/enums/visit-type.enum';
import { VisitInterceptor } from '@/model-interceptors/clinic/visit.interceptor';
import { Appointment } from '@/models/clinic/appointment';
import { Prescription } from '@/models/clinic/prescription';
import { VisitRequest } from '@/models/clinic/visit-request';

const { send, receive } = new VisitInterceptor();

// What the doctor wrote for one appointment
@InterceptModel({ send, receive })
export class Visit extends BaseCrudModel<Visit, any, number> {
  override $$__service_name__$$ = 'VisitService';
  fkAppointmentId!: number;
  fkPatientId!: number;
  visitDate!: string;
  notes?: string | null;
  prescription?: Prescription | null;
  requests!: VisitRequest[];
  visitType?: VisitType;
  // The appointment that the doctor set for the patient to come back. Saving without it cancels it.
  followUp?: Appointment | null;
  // joined, only when one visit is loaded
  patientName?: string;
  patientCode?: string;
  doctorName?: string;
  branchName?: string;
  branchAddress?: string;
}
