import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { ReferralService } from '@/services/clinic/referral.service';
import { ReferralInterceptor } from '@/model-interceptors/clinic/referral.interceptor';

const { send, receive } = new ReferralInterceptor();

@InterceptModel({ send, receive })
export class Referral extends BaseCrudModel<Referral, ReferralService> {
  override $$__service_name__$$: string = 'ReferralService';

  declare fkReferrerDoctorId: number;
  declare colleagueName: string;
  declare colleagueMobile: string;
  declare colleagueSpecialty: string;
  declare note: string;
  declare status: string;
  declare creationDate: string;

  buildForm() {
    const { colleagueName, colleagueMobile, colleagueSpecialty, note } = this;
    return {
      colleagueName: [colleagueName, [Validators.required]],
      colleagueMobile: [colleagueMobile, [Validators.required]],
      colleagueSpecialty: [colleagueSpecialty],
      note: [note],
    };
  }
}
