import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { filter, merge } from 'rxjs';
import { LanguageService } from '@/services/shared/language.service';
import { CompanyFooterComponent } from '../company-footer/company-footer.component';
import { CompanyNavbarComponent } from '../company-navbar/company-navbar.component';

// The frame of the company's own pages
@Component({
  selector: 'app-company-layout',
  imports: [RouterOutlet, TranslatePipe, CompanyFooterComponent, CompanyNavbarComponent],
  templateUrl: './company-layout.component.html',
  styleUrl: './company-layout.component.scss',
})
export class CompanyLayoutComponent {
  private route = inject(ActivatedRoute);
  private title = inject(Title);
  private translate = inject(TranslateService);

  constructor() {
    const navigated$ = inject(Router).events.pipe(filter((event) => event instanceof NavigationEnd));
    merge(navigated$, inject(LanguageService).languageChanged$)
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.setTitle());
  }

  private setTitle(): void {
    const key = this.route.firstChild?.snapshot?.data['title'];
    const site = this.translate.instant('SITE.TITLE');
    this.title.setTitle(key ? `${this.translate.instant(key)} | ${this.translate.instant('APP_NAME')}` : site);
  }
}
