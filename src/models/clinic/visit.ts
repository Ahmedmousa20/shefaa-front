import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { VisitInterceptor } from '@/model-interceptors/clinic/visit.interceptor';

const { send, receive } = new VisitInterceptor();

@InterceptModel({ send, receive })
export class Visit extends BaseCrudModel<Visit, any, number> {
  override $$__service_name__$$ = 'VisitService';
  fkAppointmentId?: number | null;
  fkPatientId!: number;
  fkDoctorId!: number;
  visitDate!: string;
  notes?: string;
  creationDate!: string;
  // joined
  patientName?: string;
  attachmentUrls?: string[];

  buildForm(): any {
    return {
      fkAppointmentId: [this.fkAppointmentId ?? null],
      fkPatientId: [this.fkPatientId, [Validators.required]],
      visitDate: [this.visitDate, [Validators.required]],
      notes: [this.notes],
    };
  }
}
