import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { LanguageService } from '@/services/shared/language.service';
import { UsageMeterComponent } from '@/shared/usage-meter/usage-meter.component';

@Component({
  selector: 'app-trial-banner',
  imports: [RouterLink, TranslatePipe, UsageMeterComponent],
  providers: [LocaleNumberPipe],
  templateUrl: './trial-banner.component.html',
  styleUrl: './trial-banner.component.scss',
})
export class TrialBannerComponent {
  protected readonly plan = inject(PlanUsageService);
  private language = inject(LanguageService);
  private translate = inject(TranslateService);
  private localeNumber = inject(LocaleNumberPipe);

  protected readonly visible = computed(() => this.plan.isTrial() || this.plan.isExpired());

  // Arabic has its own form for one, two, a few and many days
  protected get daysText(): string {
    const days = this.plan.daysLeft();
    const form = new Intl.PluralRules(this.language.getLocale()).select(days);
    return this.translate.instant(`SHELL.DAYS.${form}`, { count: this.localeNumber.transform(days) });
  }
}
