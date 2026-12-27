import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SAMPLE_TEMPLATES, sampleDoctor } from '@/constants/sample-doctor';
import { PageTemplate } from '@/enums/page-template.enum';
import { PublicService } from '@/services/clinic/public.service';
import { SamplePublicService } from '@/services/public/sample-public.service';
import { LanguageService } from '@/services/shared/language.service';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';
import { DoctorProfileComponent } from '../../public/doctor-profile/doctor-profile.component';

// The whole page of an invented doctor, to look at a template before signing up
@Component({
  selector: 'app-sample-page',
  imports: [RouterLink, TranslatePipe, DoctorProfileComponent, LanguageSwitchComponent],
  templateUrl: './sample-page.component.html',
  styleUrl: './sample-page.component.scss',
  providers: [{ provide: PublicService, useClass: SamplePublicService }],
})
export class SamplePageComponent {
  private translate = inject(TranslateService);
  private language = toSignal(inject(LanguageService).languageChanged$);

  private params = toSignal(inject(ActivatedRoute).paramMap);

  protected readonly doctor = computed(() => {
    this.language();
    const template = Object.values(SAMPLE_TEMPLATES).indexOf(this.params()?.get('template') ?? '');
    return sampleDoctor(Math.max(template, PageTemplate.Basic), (key) => this.translate.instant(`SAMPLE.${key}`));
  });
}
