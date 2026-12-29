import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { PageTextService } from '@/services/clinic/page-text.service';
import { PageTextInterceptor } from '@/model-interceptors/clinic/page-text.interceptor';

const { send, receive } = new PageTextInterceptor();

@InterceptModel({ send, receive })
export class PageText extends BaseCrudModel<PageText, PageTextService> {
  override $$__service_name__$$: string = 'PageTextService';

  declare fkDoctorId: number;
  declare language: string;
  declare bio: string;
  declare patientMessage: string;
  declare patientPromise: string;

  buildForm() {
    const { bio, patientMessage, patientPromise } = this;
    return {
      bio: [bio, [Validators.maxLength(160)]],
      patientMessage: [patientMessage, [Validators.maxLength(600)]],
      patientPromise: [patientPromise, [Validators.maxLength(600)]],
    };
  }
}
