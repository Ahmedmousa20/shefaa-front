import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { SpecialtyService } from '@/services/clinic/lookup/specialty.service';
import { SpecialtyInterceptor } from '@/model-interceptors/clinic/specialty.interceptor';
import { notBlank } from '@/utils/validators';

const { send, receive } = new SpecialtyInterceptor();

@InterceptModel({ send, receive })
export class Specialty extends BaseCrudModel<Specialty, SpecialtyService> {
  override $$__service_name__$$: string = 'SpecialtyService';

  declare name: string;
  declare nameAr: string;
  declare isActive: boolean;
  // Other doctors never see what a patient has with its doctors
  declare isSensitive: boolean;

  getName(lang: string = 'ar'): string {
    return lang === 'ar' ? (this.nameAr || this.name) : this.name;
  }

  buildForm() {
    const { name, nameAr, isActive, isSensitive } = this;
    return {
      name: [name, [Validators.required, notBlank, Validators.maxLength(200)]],
      nameAr: [nameAr, [Validators.required, notBlank, Validators.maxLength(200)]],
      isActive: [isActive !== undefined ? isActive : true],
      isSensitive: [!!isSensitive],
    };
  }
}
