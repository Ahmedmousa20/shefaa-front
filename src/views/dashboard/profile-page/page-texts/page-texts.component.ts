import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Textarea } from 'primeng/textarea';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { PublicDoctorProfile, PublicPageText } from '@/models/public/public-doctor-profile';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { EditorCardComponent } from '../editor-card/editor-card.component';

// The texts of the page in both languages. An empty one shows the default text.
@Component({
  selector: 'app-page-texts',
  imports: [RouterLink, TranslatePipe, Textarea, LocaleNumberPipe, SegmentedComponent, EditorCardComponent],
  templateUrl: './page-texts.component.html',
  styleUrl: './page-texts.component.scss',
})
export class PageTextsComponent {
  private translate = inject(TranslateService);

  readonly arabic = input.required<PublicPageText>();
  readonly english = input.required<PublicPageText>();
  readonly doctor = input.required<PublicDoctorProfile>();
  readonly textChange = output<{ pageTextAr: PublicPageText } | { pageTextEn: PublicPageText }>();

  protected readonly language = signal(LANGUAGE_ENUM.ARABIC);
  protected readonly text = computed(() => (this.language() === LANGUAGE_ENUM.ARABIC ? this.arabic() : this.english()));
  protected readonly languages = [
    { label: 'PROFILE_PAGE.ARABIC', value: LANGUAGE_ENUM.ARABIC },
    { label: 'PROFILE_PAGE.ENGLISH', value: LANGUAGE_ENUM.ENGLISH },
  ];
  protected readonly fields: { name: keyof PublicPageText; label: string; hint: string; maxLength: number }[] = [
    { name: 'bio', label: 'PROFILE_PAGE.BIO_LABEL', hint: 'PROFILE_PAGE.BIO_HINT', maxLength: 160 },
    { name: 'patientMessage', label: 'PROFILE_PAGE.PATIENT_MESSAGE_LABEL', hint: 'PROFILE_PAGE.PATIENT_MESSAGE_HINT', maxLength: 600 },
    { name: 'patientPromise', label: 'PROFILE_PAGE.PATIENT_PROMISE_LABEL', hint: 'PROFILE_PAGE.PATIENT_PROMISE_HINT', maxLength: 600 },
  ];
  // What the page shows when the field is empty, in the language of the text
  protected readonly defaults = computed<PublicPageText>(() => {
    const { specialtyName, specialtyNameAr, academicTitle } = this.doctor();
    const isArabic = this.language() === LANGUAGE_ENUM.ARABIC;
    const specialty = isArabic ? (specialtyNameAr ?? specialtyName) : specialtyName;
    const promise = isArabic ? 'PROFILE_PAGE.DEFAULT_PROMISE_AR' : 'PROFILE_PAGE.DEFAULT_PROMISE_EN';
    return { bio: academicTitle || specialty, patientMessage: specialty, patientPromise: this.translate.instant(promise) };
  });

  protected change(name: keyof PublicPageText, value: string): void {
    const text = { ...this.text(), [name]: value };
    this.textChange.emit(this.language() === LANGUAGE_ENUM.ARABIC ? { pageTextAr: text } : { pageTextEn: text });
  }
}
