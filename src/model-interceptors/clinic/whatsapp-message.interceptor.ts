import { ModelInterceptorContract } from 'cast-response';
import { WhatsAppMessage } from '@/models/clinic/whatsapp/whatsapp-message';

export class WhatsAppMessageInterceptor implements ModelInterceptorContract<WhatsAppMessage> {
  receive(model: WhatsAppMessage): WhatsAppMessage {
    return model;
  }

  send(model: Partial<WhatsAppMessage>): Partial<WhatsAppMessage> {
    return model;
  }
}
