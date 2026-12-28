import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { VisitInterceptor } from '@/model-interceptors/clinic/visit.interceptor';
import { Appointment } from '@/models/clinic/appointment';
import { Prescription } from '@/models/clinic/prescription';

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
  // The appointment that the doctor set for the patient to come back. Saving without it cancels it.
  followUp?: Appointment | null;
  // joined, only when one visit is loaded
  patientName?: string;
  patientCode?: string;
  doctorName?: string;
  branchName?: string;
  branchAddress?: string;

  buildForm(): any {
    return {
      notes: [this.notes ?? '', [Validators.maxLength(5000)]],
      prescription: [this.prescription?.content ?? '', [Validators.maxLength(5000)]],
      brandingType: [this.prescription?.brandingType ?? PrescriptionBranding.Doctor],
    };
  }
}
