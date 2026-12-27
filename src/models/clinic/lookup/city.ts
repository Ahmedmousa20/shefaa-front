import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { CityService } from '@/services/clinic/lookup/city.service';
import { CityInterceptor } from '@/model-interceptors/clinic/city.interceptor';
import { notBlank } from '@/utils/validators';

const { send, receive } = new CityInterceptor();

@InterceptModel({ send, receive })
export class City extends BaseCrudModel<City, CityService> {
  override $$__service_name__$$: string = 'CityService';

  declare name: string;
  declare nameAr: string;
  declare fkGovernorateId?: number;
  declare isActive: boolean;

  getName(lang: string = 'ar'): string {
    return lang === 'ar' ? (this.nameAr || this.name) : this.name;
  }

  buildForm() {
    const { name, nameAr, fkGovernorateId, isActive } = this;
    return {
      name: [name, [Validators.required, notBlank, Validators.maxLength(200)]],
      nameAr: [nameAr, [Validators.required, notBlank, Validators.maxLength(200)]],
      fkGovernorateId: [fkGovernorateId ?? null, [Validators.required]],
      isActive: [isActive !== undefined ? isActive : true],
    };
  }
}
