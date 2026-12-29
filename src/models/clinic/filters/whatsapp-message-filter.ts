import { WhatsAppMessageType } from '@/enums/whatsapp-message-type.enum';

export class WhatsAppMessageFilter {
  messageType?: WhatsAppMessageType;
  // sent, delivered, read or failed
  status?: string;
}
