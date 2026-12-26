import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { DoctorService } from '@/services/clinic/doctor.service';
import { DoctorInterceptor } from '@/model-interceptors/clinic/doctor.interceptor';

const { send, receive } = new DoctorInterceptor();

@InterceptModel({ send, receive })
export class Doctor extends BaseCrudModel<Doctor, DoctorService> {
  override $$__service_name__$$: string = 'DoctorService';

  declare displayName: string;
  declare fkSpecialtyId: number;
  declare specialtyName: string;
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
    const {
      displayName, fkSpecialtyId, academicTitle, bio,
      yearsOfExperience, phone, whatsapp, email,
      facebookUrl, instagramUrl,
    } = this;

    return {
      displayName: [displayName, [Validators.required, Validators.maxLength(200)]],
      fkSpecialtyId: [fkSpecialtyId, [Validators.required]],
      academicTitle: [academicTitle],
      bio: [bio],
      yearsOfExperience: [yearsOfExperience ?? 0],
      phone: [phone],
      whatsapp: [whatsapp, [Validators.required]],
      email: [email, [Validators.required, Validators.email]],
      facebookUrl: [facebookUrl],
      instagramUrl: [instagramUrl],
    };
  }
}
