import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';

@Component({
  selector: 'app-company-navbar',
  imports: [RouterLink, RouterLinkActive, TranslatePipe, BrandLogoComponent, LanguageSwitchComponent],
  templateUrl: './company-navbar.component.html',
  styleUrl: './company-navbar.component.scss',
  host: { '(keydown.escape)': 'isOpen.set(false)' },
})
export class CompanyNavbarComponent {
  protected readonly links = [
    { path: '/features', label: 'COMPANY.NAV_FEATURES' },
    { path: '/templates', label: 'COMPANY.NAV_TEMPLATES' },
    { path: '/solutions', label: 'COMPANY.NAV_SOLUTIONS' },
    { path: '/about', label: 'COMPANY.NAV_ABOUT' },
    { path: '/contact', label: 'COMPANY.NAV_CONTACT' },
  ];
  // The links on small screens
  protected readonly isOpen = signal(false);
}
