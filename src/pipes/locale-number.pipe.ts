import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from '@/services/shared/language.service';

const formats = new Map<string, Intl.NumberFormat>();

// Digits in the style of the current language: ٣٠ in Arabic, 30 in English.
// Impure, so numbers change together with the language.
@Pipe({ name: 'localeNumber', pure: false })
export class LocaleNumberPipe implements PipeTransform {
  private language = inject(LanguageService);

  transform(value: number | null | undefined, style: 'decimal' | 'percent' = 'decimal'): string {
    const locale = this.language.getLocale();
    const key = `${locale}|${style}`;
    let format = formats.get(key);
    if (!format) {
      format = new Intl.NumberFormat(locale === 'ar-EG' ? 'ar-EG-u-nu-arab' : locale, { style, maximumFractionDigits: style === 'percent' ? 0 : 2 });
      formats.set(key, format);
    }
    return format.format(value ?? 0);
  }
}
