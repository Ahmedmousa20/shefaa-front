import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PAGE_TEMPLATES } from '@/constants/page-templates';
import { SAMPLE_TEMPLATES } from '@/constants/sample-doctor';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LanguageService } from '@/services/shared/language.service';
import { CompanyCtaComponent } from '../company-cta/company-cta.component';

@Component({
  selector: 'app-company-templates',
  imports: [RouterLink, TranslatePipe, LocaleNumberPipe, CompanyCtaComponent],
  templateUrl: './templates.component.html',
  styleUrl: './templates.component.scss',
})
export class TemplatesComponent {
  private language = toSignal(inject(LanguageService).languageChanged$);
  protected readonly templates = computed(() =>
    PAGE_TEMPLATES.map((template) => {
      const path = SAMPLE_TEMPLATES[template.value];
      return { ...template, path, image: `assets/images/company/${path}-${this.language()}.webp` };
    })
  );
  // Translation keys: TEMPLATES.<key> and TEMPLATES.<key>_TEXT
  protected readonly reasons = ['READY', 'NO_DRAGGING', 'BOOKING', 'ARABIC'];
  // TEMPLATES.ROW_<key>, _OTHER and _OURS
  protected readonly rows = ['START', 'RESULT', 'PATIENTS', 'EDIT'];
}
