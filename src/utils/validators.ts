import { videoPlayerUrl } from '@/utils/video-url';
import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ValidationErrorKeyEnum } from '@/enums/validation-error-key-enum';
import { replaceVariables } from '@/utils/message-variables';
import { toMinutes } from '@/utils/time';

// 01012345678, also when typed with Arabic digits, spaces or +20
export function egyptianMobile(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const digits = toLatinDigits(String(control.value)).replace(/[\s()-]/g, '').replace(/^(\+|00)20?0?/, '0');
  return /^01[0125]\d{8}$/.test(digits) ? null : { [ValidationErrorKeyEnum.EG_MOBILE]: true };
}

// Egyptian, or another country's with its code: +966512345678. The same rule as the API.
export function mobileNumber(control: AbstractControl): ValidationErrors | null {
  if (!control.value || !egyptianMobile(control)) return null;
  const digits = toLatinDigits(String(control.value)).replace(/[\s()-]/g, '').replace(/^00/, '+');
  return /^\+(?!20)[1-9]\d{7,14}$/.test(digits) ? null : { [ValidationErrorKeyEnum.MOBILE]: true };
}

// Spaces alone don't count as an answer
export function notBlank(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value && !control.value.trim() ? { [ValidationErrorKeyEnum.REQUIRED]: true } : null;
}

// The same shape the API accepts
export function pageSlug(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  return /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(control.value) ? null : { [ValidationErrorKeyEnum.SLUG_FORMAT]: true };
}

// For a day with isActive, fromTime and toTime. A day can end at midnight.
export function workingHours(control: AbstractControl): ValidationErrors | null {
  const { isActive, fromTime, toTime } = (control as FormGroup).value;
  if (!isActive) return null;
  const from = toMinutes(fromTime);
  const to = toMinutes(toTime);
  const isValid = from !== null && to !== null && from < (to || 24 * 60);
  return isValid ? null : { [ValidationErrorKeyEnum.INVALID_HOURS]: true };
}

export function wholeNumber(control: AbstractControl): ValidationErrors | null {
  const { value } = control;
  return value === null || value === '' || Number.isInteger(Number(value)) ? null : { [ValidationErrorKeyEnum.INTEGER]: true };
}

// A mobile, a landline with its area code, or a hotline of five digits
export function clinicPhone(control: AbstractControl): ValidationErrors | null {
  if (!control.value?.trim()) return null;
  return /^(\+?\d{7,15}|\d{5})$/.test(toLatinDigits(control.value).replace(/[\s-]/g, '')) ? null : { [ValidationErrorKeyEnum.PHONE]: true };
}

// The link of a page on that network, with or without https://
export function socialUrl(...hosts: string[]): ValidatorFn {
  return (control) => {
    const text = control.value?.trim();
    if (!text) return null;
    try {
      const { protocol, hostname } = new URL(text.includes('://') ? text : `https://${text}`);
      if (/^https?:$/.test(protocol) && text.length <= 490 && hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`))) return null;
    } catch {
      // Not a link at all
    }
    return { [ValidationErrorKeyEnum.SOCIAL_URL]: true };
  };
}

export function domainName(control: AbstractControl): ValidationErrors | null {
  const text = control.value?.trim().toLowerCase();
  if (!text) return null;
  const isValid = text.length <= 253 && /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(text);
  return isValid ? null : { [ValidationErrorKeyEnum.DOMAIN]: true };
}

export function toLatinDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

// A YouTube or Vimeo link that the public page can play
export function videoUrl(control: AbstractControl): ValidationErrors | null {
  return !control.value || videoPlayerUrl(control.value) ? null : { videoUrl: true };
}

// The rules of Meta for a WhatsApp text, the same as in the API: known variables only, and words before the first and after the last one
export function messageText(control: AbstractControl): ValidationErrors | null {
  const text = control.value?.trim();
  if (!text) return null;
  if (/[{}]/.test(replaceVariables(text, () => ' '))) return { [ValidationErrorKeyEnum.UNKNOWN_VARIABLE]: true };
  return /^[^\p{L}\p{N}{]*\{|\}[^\p{L}\p{N}]*$/u.test(text) ? { [ValidationErrorKeyEnum.VARIABLE_AT_EDGE]: true } : null;
}
