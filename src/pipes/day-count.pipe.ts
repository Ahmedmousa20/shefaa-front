import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LanguageService } from '@/services/shared/language.service';
import { LocaleNumberPipe } from './locale-number.pipe';

// A number of days in words. Arabic has its own form for one, two, a few and many days.
// Impure, so it changes together with the language.
@Pipe({ name: 'dayCount', pure: false })
export class DayCountPipe implements PipeTransform {
  private language = inject(LanguageService);
  private translate = inject(TranslateService);
  private localeNumber = new LocaleNumberPipe();

  transform(days: number): string {
    const form = new Intl.PluralRules(this.language.getLocale()).select(days);
    return this.translate.instant(`SHELL.DAYS.${form}`, { count: this.localeNumber.transform(days) });
  }
}
