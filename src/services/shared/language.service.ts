import { inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import type { Translation } from 'primeng/api';
import { PrimeNG } from 'primeng/config';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LAYOUT_DIRECTION_ENUM } from '@/enums/layout-direction-enum';
import { TranslateService } from '@ngx-translate/core';
import { LOCALSTORAGE_ENUM } from '@/enums/local-storage-enum';
import { LocalStorageService } from '@/services/shared/local-storage.service';
import { FactoryService } from '@/services/factory-service';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  translateService = inject(TranslateService);
  localStorageService = inject(LocalStorageService);
  private document = inject(DOCUMENT);
  private title = inject(Title);
  private meta = inject(Meta);
  private primeNG = inject(PrimeNG);
  // Arabic is the default language
  private _currentLanguage = LANGUAGE_ENUM.ARABIC;
  languageChanged$ = new BehaviorSubject<string>(this._currentLanguage);

  constructor() {
    FactoryService.registerService('LanguageService', this);
  }

  // Called once before the application starts: the translation file is loaded before the first screen is drawn
  init(): Observable<unknown> {
    const languages = [LANGUAGE_ENUM.ARABIC, LANGUAGE_ENUM.ENGLISH];
    this.translateService.addLangs(languages);
    this.translateService.setDefaultLang(LANGUAGE_ENUM.ARABIC);

    // A link can ask for a language, and that doesn't change the choice kept in this browser
    const linkLanguage = new URLSearchParams(this.document.location.search).get('lang') as LANGUAGE_ENUM;
    if (languages.includes(linkLanguage)) return this.applyLanguage(linkLanguage, false);

    const storedLanguage = this.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE);
    const langToUse = languages.includes(storedLanguage) ? storedLanguage : LANGUAGE_ENUM.ARABIC;

    return this.applyLanguage(langToUse);
  }

  getCurrentLanguage(): LANGUAGE_ENUM {
    return this._currentLanguage;
  }

  getLocale(): string {
    return this._currentLanguage === LANGUAGE_ENUM.ARABIC ? 'ar-EG' : 'en-US';
  }

  getDirection(): LAYOUT_DIRECTION_ENUM {
    return this._currentLanguage === LANGUAGE_ENUM.ARABIC
      ? LAYOUT_DIRECTION_ENUM.RTL
      : LAYOUT_DIRECTION_ENUM.LTR;
  }

  setLanguage(lang: LANGUAGE_ENUM): void {
    this.applyLanguage(lang).subscribe();
  }

  private applyLanguage(lang: LANGUAGE_ENUM, keep = true): Observable<unknown> {
    return this.translateService.use(lang).pipe(
      tap(() => {
        if (this.translateService.currentLang !== lang) return;

        this._currentLanguage = lang;
        if (keep) this.localStorageService.set(LOCALSTORAGE_ENUM.LANGUAGE, lang);
        this.document.documentElement.dir = this.getDirection();
        this.document.documentElement.lang = lang;
        this.title.setTitle(this.translateService.instant('SITE.TITLE'));
        this.meta.updateTag({
          name: 'description',
          content: this.translateService.instant('SITE.DESCRIPTION'),
        });

        const locale: Translation = this.translateService.instant('PRIMENG');
        this.primeNG.setTranslation({
          ...locale,
          aria: { ...this.primeNG.translation.aria, ...locale.aria },
        });
        this.languageChanged$.next(lang);
      })
    );
  }
}
