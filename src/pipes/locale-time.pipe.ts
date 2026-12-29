import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from '@/services/shared/language.service';
import { formatMinutes, toMinutes } from '@/utils/time';

// A time of day from the API, "17:30:00" or "05:30 PM", in the current language
@Pipe({ name: 'localeTime', pure: false })
export class LocaleTimePipe implements PipeTransform {
  private language = inject(LanguageService);

  transform(value: string | null | undefined): string {
    const minutes = toMinutes(value);
    return minutes === null ? '' : formatMinutes(minutes, this.language.getLocale());
  }
}
