import { inject, Pipe, PipeTransform } from '@angular/core';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';

// The Arabic or the English name. Impure, so it changes together with the language.
@Pipe({ name: 'localeName', pure: false })
export class LocaleNamePipe implements PipeTransform {
  private language = inject(LanguageService);

  transform(item: { name?: string; nameAr?: string } | null | undefined): string {
    return (this.language.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? item?.nameAr : item?.name) ?? '';
  }
}
