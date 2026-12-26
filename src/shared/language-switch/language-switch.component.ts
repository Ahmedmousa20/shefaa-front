import { booleanAttribute, Component, inject, input } from '@angular/core';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';

@Component({
  selector: 'app-language-switch',
  templateUrl: './language-switch.component.html',
  styleUrl: './language-switch.component.scss',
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
