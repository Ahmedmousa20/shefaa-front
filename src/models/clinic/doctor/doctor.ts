import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { DoctorService } from '@/services/clinic/doctor.service';
import { clinicPhone, mobileNumber, notBlank, socialUrl, wholeNumber } from '@/utils/validators';
import { DoctorInterceptor } from '@/model-interceptors/clinic/doctor.interceptor';

const { send, receive } = new DoctorInterceptor();

@InterceptModel({ send, receive })
export class Doctor extends BaseCrudModel<Doctor, DoctorService> {
  override $$__service_name__$$: string = 'DoctorService';

  declare displayName: string;
  declare fkSpecialtyId: number;
  declare specialtyName: string;
  declare specialtyNameAr: string;
  declare academicTitle: string;
  declare bio: string;
  declare photoUrl: string;
  declare yearsOfExperience: number;
  declare phone: string;
  declare whatsapp: string;
  declare email: string;
  declare facebookUrl: string;
  declare instagramUrl: string;
  declare slug: string;
  declare pageTemplate: number;
  declare whatsappOptIn: boolean;
  declare isActive: boolean;
  declare trialEndDate: string;
  declare qualifications: string[];
  declare services: string[];
  declare creationDate: string;

  buildForm() {
    return {
      displayName: [this.displayName, [Validators.required, notBlank, Validators.maxLength(200)]],
      fkSpecialtyId: [this.fkSpecialtyId, Validators.required],
      academicTitle: [this.academicTitle ?? '', Validators.maxLength(200)],
      bio: [this.bio ?? '', Validators.maxLength(2000)],
      yearsOfExperience: [this.yearsOfExperience ?? 0, [Validators.min(0), Validators.max(80), wholeNumber]],
      phone: [this.phone ?? '', clinicPhone],
      whatsapp: [this.whatsapp, [Validators.required, mobileNumber]],
      qualifications: [this.qualifications ?? []],
      services: [this.services ?? []],
      facebookUrl: [this.facebookUrl ?? '', socialUrl('facebook.com', 'fb.com')],
      instagramUrl: [this.instagramUrl ?? '', socialUrl('instagram.com')],
    };
  }
}
