import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Gender } from '@/enums/gender.enum';
import { AbstractControl, Validators } from '@angular/forms';
import { mobileNumber, notBlank } from '@/utils/validators';
import { InterceptModel } from 'cast-response';
import { PatientInterceptor } from '@/model-interceptors/clinic/patient.interceptor';

const { send, receive } = new PatientInterceptor();

@InterceptModel({ send, receive })
export class Patient extends BaseCrudModel<Patient, any, number> {
  override $$__service_name__$$ = 'PatientService';
  fkDoctorId!: number;
  name!: string;
  mobile!: string;
  gender?: Gender | null;
  // "yyyy-MM-dd"
  birthDate?: string | null;
  patientCode?: string;
  creationDate!: string;
  chronicDiseases?: string[];
  whatsappOptIn?: boolean;
  // computed
  visitsCount?: number;
  lastBookingDate?: string;

  buildForm(): any {
    return {
      name: [this.name, [Validators.required, notBlank, Validators.minLength(2), Validators.maxLength(200)]],
      mobile: [this.mobile, [Validators.required, mobileNumber]],
      gender: [this.gender ?? null],
      birthDate: [this.birthDate ?? null],
      chronicDiseases: [this.chronicDiseases ?? [], [diseaseList]],
      whatsappOptIn: [this.whatsappOptIn ?? false],
    };
  }
}

// The same limits as the API
function diseaseList(control: AbstractControl<string[]>) {
  const isValid = control.value.length <= 20 && control.value.every((disease) => disease.length <= 100);
  return isValid ? null : { diseaseList: true };
}
