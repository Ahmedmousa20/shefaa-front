import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { WhatsAppService } from '@/services/clinic/whatsapp.service';
import { WhatsAppMessageInterceptor } from '@/model-interceptors/clinic/whatsapp-message.interceptor';

const { send, receive } = new WhatsAppMessageInterceptor();

@InterceptModel({ send, receive })
export class WhatsAppMessage extends BaseCrudModel<WhatsAppMessage, WhatsAppService> {
  override $$__service_name__$$: string = 'WhatsAppService';

  declare fkDoctorId: number;
  declare fkPatientId: number | null;
  declare patientName?: string;
  declare patientMobile?: string;
  // The rule that sent it, when it still exists
  declare automationRuleName?: string;
  // WhatsAppMessageType enum
  declare messageType: number;
  declare content: string;
  // Empty when WhatsApp refused the message
  declare sentAt?: string;
  // pending, sent, delivered, read or failed
  declare status: string;
  declare creationDate: string;

  buildForm() { return {}; }
}
