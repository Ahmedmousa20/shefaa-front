import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { AutomationOffsetUnit, AutomationTrigger, WhatsAppTemplateStatus } from '@/enums/automation.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { AutomationRuleInterceptor } from '@/model-interceptors/clinic/automation-rule.interceptor';
import { messageText, notBlank } from '@/utils/validators';

const { send, receive } = new AutomationRuleInterceptor();

// An event of a booking and the WhatsApp message that follows it
@InterceptModel({ send, receive })
export class AutomationRule extends BaseCrudModel<AutomationRule, any, number> {
  override $$__service_name__$$ = 'AutomationRuleService';
  name!: string;
  // Only bookings of this type get the message
  visitType!: VisitType;
  trigger!: AutomationTrigger;
  offsetValue?: number | null;
  offsetUnit?: AutomationOffsetUnit | null;
  body!: string;
  isActive!: boolean;
  // computed
  sentCount?: number;
  textStatus?: WhatsAppTemplateStatus;
  rejectionReason?: string;
  // The approved text that is sent until Meta approves the one in body
  liveBody?: string;

  buildForm(): any {
    return {
      name: [this.name, [Validators.required, notBlank, Validators.maxLength(100)]],
      visitType: [this.visitType],
      trigger: [this.trigger],
      offsetValue: [this.offsetValue ?? 1],
      offsetUnit: [this.offsetUnit ?? AutomationOffsetUnit.Day],
      body: [this.body, [Validators.required, notBlank, Validators.maxLength(1000), messageText]],
    };
  }
}
