import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PlanDurationUnit } from '@/enums/plan-duration-unit.enum';
import { PlanDuration } from '@/models/clinic/subscription-plan-info';
import { LanguageService } from '@/services/shared/language.service';
import { LocaleNumberPipe } from './locale-number.pipe';

// The length of a plan in words: "3 weeks". Impure, so it changes together with the language.
@Pipe({ name: 'planDuration', pure: false })
export class PlanDurationPipe implements PipeTransform {
  private language = inject(LanguageService);
  private translate = inject(TranslateService);
  private localeNumber = new LocaleNumberPipe();

  transform({ durationValue, durationUnit }: PlanDuration): string {
    if (durationValue == null || durationUnit == null) return '';
    const form = new Intl.PluralRules(this.language.getLocale()).select(durationValue);
    return this.translate.instant(`SUBSCRIPTION.DURATION.${PlanDurationUnit[durationUnit].toUpperCase()}.${form}`, {
      count: this.localeNumber.transform(durationValue),
    });
  }
}
