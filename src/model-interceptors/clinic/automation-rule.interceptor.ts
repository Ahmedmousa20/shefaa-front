import { ModelInterceptorContract } from 'cast-response';
import { AutomationTrigger } from '@/enums/automation.enum';
import { AutomationRule } from '@/models/clinic/automation-rule';

export class AutomationRuleInterceptor implements ModelInterceptorContract<AutomationRule> {
  receive(model: AutomationRule): AutomationRule {
    return model;
  }

  send(model: Partial<AutomationRule>): Partial<AutomationRule> {
    if (model.trigger !== AutomationTrigger.BeforeAppointment) model.offsetValue = model.offsetUnit = null;
    return model;
  }
}
