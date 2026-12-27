import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from '@/services/shared/language.service';

type DateStyle = 'weekday' | 'weekdayName' | 'date' | 'time' | 'dateTime' | 'day' | 'dayMonth' | 'month' | 'monthYear';

const STYLES: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  weekday: { weekday: 'long', day: 'numeric', month: 'long' },
  weekdayName: { weekday: 'long' },
  date: { day: 'numeric', month: 'long', year: 'numeric' },
  time: { hour: 'numeric', minute: '2-digit', hour12: true },
  dateTime: { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true },
  day: { day: 'numeric' },
  dayMonth: { day: 'numeric', month: 'long' },
  month: { month: 'short' },
  monthYear: { month: 'long', year: 'numeric' },
};
const formats = new Map<string, Intl.DateTimeFormat>();

// Dates and times of the clinic, always in Cairo time and in the current language
@Pipe({ name: 'localeDate', pure: false })
export class LocaleDatePipe implements PipeTransform {
  private language = inject(LanguageService);

  transform(value: Date | string | null | undefined, style: DateStyle = 'date'): string {
    if (!value) return '';
    const locale = this.language.getLocale();
    const key = `${locale}|${style}`;
    let format = formats.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat(locale === 'ar-EG' ? 'ar-EG-u-nu-arab' : 'en-GB', { timeZone: 'Africa/Cairo', ...STYLES[style] });
      formats.set(key, format);
    }
    // A date without a time is the same day in every time zone
    const isDateOnly = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T00:00:00)?$/.test(value);
    return format.format(new Date(isDateOnly ? `${value.slice(0, 10)}T12:00:00Z` : value));
  }
}
