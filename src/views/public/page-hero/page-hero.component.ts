import { Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PublicDoctorProfile } from '@/models/public/public-doctor-profile';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LanguageService } from '@/services/shared/language.service';
import { whatsappUrl } from '@/utils/whatsapp-url';
import { PagePortraitComponent } from '../page-portrait/page-portrait.component';

@Component({
  selector: 'app-page-hero',
  imports: [TranslatePipe, LocaleNumberPipe, PagePortraitComponent],
  templateUrl: './page-hero.component.html',
  styleUrl: './page-hero.component.scss',
})
export class PageHeroComponent {
  private language = inject(LanguageService);

  readonly doctor = input.required<PublicDoctorProfile>();
  readonly specialty = input.required<string>();
  readonly headline = input.required<string>();
  readonly book = output<void>();

  protected readonly whatsapp = computed(() => whatsappUrl(this.doctor().whatsapp));
  // The last word of the name stands out
  protected readonly name = computed(() => {
    const words = this.doctor().displayName.trim().split(/\s+/);
    return { start: words.slice(0, -1).join(' '), end: words.at(-1) };
  });

  protected plural(key: string, count: number): string {
    return `${key}.${new Intl.PluralRules(this.language.getLocale()).select(count)}`;
  }
}
