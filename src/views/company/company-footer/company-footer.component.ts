import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '@/services/shared/language.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';

@Component({
  selector: 'app-company-footer',
  imports: [RouterLink, TranslatePipe, BrandLogoComponent, LanguageSwitchComponent],
  templateUrl: './company-footer.component.html',
  styleUrl: './company-footer.component.scss',
})
export class CompanyFooterComponent {
  private languageService = inject(LanguageService);
  private language = toSignal(this.languageService.languageChanged$);
  protected readonly year = computed(() => this.language() && new Intl.NumberFormat(this.languageService.getLocale(), { useGrouping: false }).format(new Date().getFullYear()));
  protected readonly groups = [
    {
      title: 'APP_NAME',
      links: [
        { path: '/features', label: 'COMPANY.FOOTER_FEATURES' },
        { path: '/solutions', label: 'COMPANY.FOOTER_SOLUTIONS' },
        { path: '/about', label: 'COMPANY.NAV_ABOUT' },
        { path: '/', fragment: 'questions', label: 'COMPANY.FOOTER_QUESTIONS' },
      ],
    },
    {
      title: 'COMPANY.FOOTER_START',
      links: [
        { path: '/register', label: 'COMPANY.START_TRIAL' },
        { path: '/contact', fragment: 'demo', label: 'COMPANY.REQUEST_DEMO' },
        { path: '/login', label: 'COMPANY.FOOTER_LOGIN' },
        { path: '/sample/basic', label: 'COMPANY.FOOTER_SAMPLE' },
      ],
    },
  ];
}
