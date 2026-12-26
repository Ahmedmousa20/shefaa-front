import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from '@/services/shared/language.service';

const STYLES: Record<string, Intl.DateTimeFormatOptions> = {
  weekday: { weekday: 'long', day: 'numeric', month: 'long' },
  date: { day: 'numeric', month: 'long', year: 'numeric' },
  time: { hour: 'numeric', minute: '2-digit' },
};
const formats = new Map<string, Intl.DateTimeFormat>();

// Dates and times of the clinic, always in Cairo time and in the current language
@Pipe({ name: 'localeDate', pure: false })
export class LocaleDatePipe implements PipeTransform {
  private language = inject(LanguageService);

  transform(value: Date | string | null | undefined, style: 'weekday' | 'date' | 'time' = 'date'): string {
    if (!value) return '';
    const locale = this.language.getLocale();
    const key = `${locale}|${style}`;
    let format = formats.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat(locale === 'ar-EG' ? 'ar-EG-u-nu-arab' : 'en-GB', { timeZone: 'Africa/Cairo', ...STYLES[style] });
      formats.set(key, format);
    }
    return format.format(new Date(value));
  }
}
