import { toLatinDigits } from '@/utils/validators';

// 01012345678 or +966512345678 -> a link that opens a chat
export function whatsappUrl(mobile: string | null | undefined): string | null {
  const digits = toLatinDigits(mobile ?? '').replace(/\D/g, '').replace(/^00/, '');
  if (!digits) return null;
  return `https://wa.me/${digits.startsWith('0') ? `2${digits}` : digits}`;
}
