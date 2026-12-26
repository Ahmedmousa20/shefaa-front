import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { AssistantService } from '@/services/clinic/assistant.service';
import { AssistantInterceptor } from '@/model-interceptors/clinic/assistant.interceptor';

const { send, receive } = new AssistantInterceptor();

@InterceptModel({ send, receive })
export class Assistant extends BaseCrudModel<Assistant, AssistantService> {
  override $$__service_name__$$: string = 'AssistantService';

  declare fkDoctorId: number;
  declare name: string;
  declare email: string;
  declare password: string;
  declare isActive: boolean;
  declare creationDate: string;

  buildForm(isCreateMode: boolean = false) {
    const { name, email, isActive } = this;
    const form: any = {
      name: [name, [Validators.required, Validators.maxLength(200)]],
      email: [email, [Validators.required, Validators.email]],
      isActive: [isActive !== undefined ? isActive : true],
    };
    if (isCreateMode) {
      form.password = [null, [Validators.required, Validators.minLength(8)]];
    }
    return form;
  }
}
