import { Component, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { WEEK_DAYS } from '@/constants/week-days';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { PublicBranch } from '@/models/public/public-doctor-profile';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { LanguageService } from '@/services/shared/language.service';

interface OpeningHours {
  days: string[];
  fromTime: string;
  toTime: string;
}

@Component({
  selector: 'app-page-clinics',
  imports: [TranslatePipe, LocaleNumberPipe, LocaleTimePipe],
  templateUrl: './page-clinics.component.html',
  styleUrl: './page-clinics.component.scss',
})
export class PageClinicsComponent {
  private language = inject(LanguageService);

  readonly branches = input.required<PublicBranch[]>();
  // The id of the branch to book in
  readonly book = output<number>();

  protected city({ cityName, cityNameAr }: PublicBranch): string | undefined {
    return this.language.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? (cityNameAr ?? cityName) : cityName;
  }

  protected daysKey(count: number): string {
    return `PUBLIC.DAYS_A_WEEK.${new Intl.PluralRules(this.language.getLocale()).select(count)}`;
  }

  // Days with the same hours share a line. The week starts on Sunday, as in the design.
  protected hours(branch: PublicBranch): OpeningHours[] {
    const lines: OpeningHours[] = [];
    const days = branch.workingDays.filter((day) => day.isActive).sort((a, b) => ((a.dayOfWeek + 6) % 7) - ((b.dayOfWeek + 6) % 7));
    for (const { dayOfWeek, fromTime, toTime } of days) {
      const line = lines.find((item) => item.fromTime === fromTime && item.toTime === toTime);
      if (line) line.days.push(WEEK_DAYS[dayOfWeek]);
      else lines.push({ days: [WEEK_DAYS[dayOfWeek]], fromTime, toTime });
    }
    return lines;
  }
}
