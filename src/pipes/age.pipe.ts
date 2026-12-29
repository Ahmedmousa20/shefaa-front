import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from '@/services/shared/language.service';
import { clinicToday } from '@/utils/clinic-day';

// The age of a patient from the birth date ("yyyy-MM-dd"): "٣٤ سنة", and in months under two years.
// Impure, so it changes together with the language.
@Pipe({ name: 'age', pure: false })
export class AgePipe implements PipeTransform {
  private language = inject(LanguageService);

  transform(birthDate: string): string {
    const [year, month, day] = birthDate.slice(0, 10).split('-').map(Number);
    const [thisYear, thisMonth, thisDay] = clinicToday().split('-').map(Number);
    const months = (thisYear - year) * 12 + thisMonth - month - (thisDay < day ? 1 : 0);
    const isBaby = months < 24;

    const locale = this.language.getLocale();
    return new Intl.NumberFormat(locale === 'ar-EG' ? 'ar-EG-u-nu-arab' : locale, {
      style: 'unit', unit: isBaby ? 'month' : 'year', unitDisplay: 'long',
    }).format(isBaby ? months : Math.floor(months / 12));
  }
}
