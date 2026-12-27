import { AbstractControl, FormGroup, ValidationErrors } from '@angular/forms';
import { ValidationErrorKeyEnum } from '@/enums/validation-error-key-enum';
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

export function toLatinDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}
