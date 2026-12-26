import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { PatientInterceptor } from '@/model-interceptors/clinic/patient.interceptor';

const { send, receive } = new PatientInterceptor();

@InterceptModel({ send, receive })
export class Patient extends BaseCrudModel<Patient, any, number> {
  override $$__service_name__$$ = 'PatientService';
  fkDoctorId!: number;
  name!: string;
  mobile!: string;
  // 0 = male, 1 = female
  gender?: number | null;
  patientCode?: string;
  creationDate!: string;
  chronicDiseases?: string[];
  // computed
  visitsCount?: number;
  lastBookingDate?: string;

  buildForm(): any {
    return {
      name: [this.name, [Validators.required, Validators.maxLength(200)]],
      mobile: [this.mobile, [Validators.required, Validators.maxLength(20)]],
      gender: [this.gender ?? null],
    };
  }
}
