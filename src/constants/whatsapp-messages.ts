import { WhatsAppMessageType } from '@/enums/whatsapp-message-type.enum';

// In the order that a booking goes through them
export const MESSAGE_TYPES: { value: WhatsAppMessageType; label: string }[] = [
  { value: WhatsAppMessageType.Received, label: 'MESSAGES.RECEIVED' },
  { value: WhatsAppMessageType.Confirmation, label: 'MESSAGES.CONFIRMATION' },
  { value: WhatsAppMessageType.Reminder, label: 'MESSAGES.REMINDER' },
  { value: WhatsAppMessageType.FollowUp, label: 'MESSAGES.FOLLOW_UP' },
  { value: WhatsAppMessageType.Custom, label: 'MESSAGES.CUSTOM' },
];

export const messageTypeLabel = (type: WhatsAppMessageType): string => MESSAGE_TYPES.find(({ value }) => value === type)!.label;

export const MESSAGE_STATUSES: Record<string, { label: string; badge: string; icon: string }> = {
  pending: { label: 'MESSAGES.PENDING', badge: '', icon: 'pi-clock' },
  sent: { label: 'MESSAGES.SENT', badge: 'info', icon: 'pi-send' },
  delivered: { label: 'MESSAGES.DELIVERED', badge: 'success', icon: 'pi-check' },
  read: { label: 'MESSAGES.READ', badge: 'success', icon: 'pi-eye' },
  failed: { label: 'MESSAGES.FAILED', badge: 'danger', icon: 'pi-times' },
};
