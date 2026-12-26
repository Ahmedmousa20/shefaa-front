import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';

export class Prescription extends BaseCrudModel<Prescription, any, number> {
  override $$__service_name__$$ = 'PrescriptionService';
  fkVisitId!: number;
  fkPatientId!: number;
  fkDoctorId!: number;
  content!: string;
  // 0 = platform, 1 = doctor
  brandingType!: number;
  creationDate!: string;
  // joined
  patientName?: string;
  doctorName?: string;

  buildForm(): any {
    return {
      fkVisitId: [this.fkVisitId, [Validators.required]],
      fkPatientId: [this.fkPatientId, [Validators.required]],
      content: [this.content, [Validators.required]],
      brandingType: [this.brandingType ?? 0],
    };
  }
}
