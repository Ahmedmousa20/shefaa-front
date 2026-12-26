import { booleanAttribute, Component, inject, input } from '@angular/core';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';

@Component({
  selector: 'app-language-switch',
  template: `
    @if (segmented()) {
      <div class="language-pill" role="group" aria-label="Language / اللغة" dir="ltr">
        <button type="button" lang="ar" aria-label="العربية"
          [attr.aria-pressed]="language.getCurrentLanguage() === languages.ARABIC"
          (click)="language.setLanguage(languages.ARABIC)">ع</button>
        <button type="button" lang="en" aria-label="English"
          [attr.aria-pressed]="language.getCurrentLanguage() === languages.ENGLISH"
          (click)="language.setLanguage(languages.ENGLISH)">EN</button>
      </div>
    } @else {
      <button type="button" [attr.lang]="nextLanguage" (click)="language.setLanguage(nextLanguage)">
        {{ nextLanguage === languages.ENGLISH ? 'English' : 'العربية' }}
      </button>
    }
  `,
  styles: `
    :host { display: inline-flex; flex-shrink: 0; }
    button {
      min-height: 2.5rem;
      padding-inline: 0.75rem;
      border: 0;
      border-radius: var(--radius-sm);
      background: transparent;
      color: inherit;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: var(--bg-hover); }
    .language-pill {
      display: inline-flex;
      align-items: center;
      padding: 3px;
      border: 1px solid var(--border-default);
      border-radius: 999px;
      background: var(--bg-hover);
    }
    .language-pill button {
      display: grid;
      place-items: center;
      min-height: 32px;
      min-width: 44px;
      padding: 0;
      border-radius: 999px;
      color: var(--text-secondary);
      font-size: 0.875rem;
      line-height: 1;
    }
    .language-pill button[lang='ar'] { font-size: 1.125rem; }
    .language-pill button[aria-pressed='true'] {
      background: #1d1d1f;
      color: #fff;
      box-shadow: 0 2px 6px rgb(0 0 0 / 22%);
    }
  `,
})
export class LanguageSwitchComponent {
  readonly segmented = input(false, { transform: booleanAttribute });
  protected readonly language = inject(LanguageService);
  protected readonly languages = LANGUAGE_ENUM;

  protected get nextLanguage(): LANGUAGE_ENUM {
    return this.language.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? LANGUAGE_ENUM.ENGLISH
      : LANGUAGE_ENUM.ARABIC;
  }
}
