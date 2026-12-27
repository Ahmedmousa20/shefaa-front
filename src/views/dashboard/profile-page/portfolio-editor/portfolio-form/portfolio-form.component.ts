import { afterNextRender, Component, computed, effect, ElementRef, inject, input, OnInit, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { Checkbox } from 'primeng/checkbox';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { PortfolioItemType } from '@/enums/portfolio-item-type.enum';
import { PortfolioEntry } from '@/models/public/public-doctor-profile';
import { PageEditorService } from '@/services/clinic/page-editor.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { doctorPhotoError } from '@/utils/image-file';
import { notBlank, videoUrl } from '@/utils/validators';

interface EntryFields {
  title: string;
  isTitleOptional?: boolean;
  text?: string;
  textLength?: number;
}

const FIELDS: Record<PortfolioItemType, EntryFields> = {
  [PortfolioItemType.Video]: { title: 'PROFILE_PAGE.VIDEO_TITLE', isTitleOptional: true },
  [PortfolioItemType.Achievement]: { title: 'PROFILE_PAGE.ACHIEVEMENT_TITLE', text: 'PROFILE_PAGE.ACHIEVEMENT_NUMBER', textLength: 20 },
  [PortfolioItemType.Photo]: { title: 'PROFILE_PAGE.PHOTO_TITLE', isTitleOptional: true },
  [PortfolioItemType.Review]: { title: 'PROFILE_PAGE.REVIEW_NAME', text: 'PROFILE_PAGE.REVIEW_TEXT', textLength: 1000 },
  [PortfolioItemType.Faq]: { title: 'PROFILE_PAGE.FAQ_QUESTION', text: 'PROFILE_PAGE.FAQ_ANSWER', textLength: 1000 },
};

// One entry of the portfolio. The API checks the same rules.
@Component({
  selector: 'app-portfolio-form',
  imports: [ReactiveFormsModule, TranslatePipe, Checkbox, InputText, Textarea, FormFieldComponent],
  templateUrl: './portfolio-form.component.html',
  styleUrl: './portfolio-form.component.scss',
})
export class PortfolioFormComponent implements OnInit {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private pageEditor = inject(PageEditorService);

  readonly type = input.required<PortfolioItemType>();
  readonly entry = input<PortfolioEntry | null>(null);
  readonly saved = output<PortfolioEntry>();
  readonly cancelled = output<void>();

  protected readonly types = PortfolioItemType;
  protected readonly fields = computed(() => FIELDS[this.type()]);
  protected readonly uploading = signal(false);
  protected readonly photoError = signal('');
  protected readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    text: new FormControl('', { nonNullable: true }),
    url: new FormControl('', { nonNullable: true }),
    hasConsent: new FormControl(false, { nonNullable: true }),
  });

  constructor() {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('input, textarea')?.focus());
    // Another entry can be opened while the form is open
    effect(() => {
      const entry = this.entry();
      this.photoError.set('');
      this.form.reset({ title: entry?.title ?? '', text: entry?.text ?? '', url: entry?.url ?? '', hasConsent: !!entry?.hasConsent });
    });
  }

  ngOnInit(): void {
    const { isTitleOptional, text, textLength } = this.fields();
    const { title, text: textControl, url, hasConsent } = this.form.controls;
    const required = [Validators.required, notBlank];
    this.setRules(title, [...(isTitleOptional ? [] : required), Validators.maxLength(200)]);
    if (text) this.setRules(textControl, [...required, Validators.maxLength(textLength!)]);
    if (this.type() === PortfolioItemType.Video) this.setRules(url, [...required, Validators.maxLength(200), videoUrl]);
    if (this.type() === PortfolioItemType.Photo) this.setRules(url, [Validators.required]);
    if (this.type() === PortfolioItemType.Review) this.setRules(hasConsent, [Validators.requiredTrue]);
  }

  protected uploadPhoto(field: HTMLInputElement): void {
    const file = field.files?.[0];
    // So that choosing the same file again is noticed
    field.value = '';
    if (!file) return;

    this.photoError.set(doctorPhotoError(file));
    if (this.photoError()) return;

    this.uploading.set(true);
    this.pageEditor
      .uploadPhoto(file)
      .pipe(finalize(() => this.uploading.set(false)))
      .subscribe({
        next: (url) => this.form.controls.url.setValue(url),
        error: (error) => this.photoError.set(getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }

  protected save(): void {
    if (this.uploading()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      focusFirstInvalid(this.host.nativeElement);
      return;
    }
    const { title, text, url, hasConsent } = this.form.getRawValue();
    this.saved.emit({ itemType: this.type(), title: title.trim() || null, text: text.trim() || null, url: url.trim() || null, hasConsent });
  }

  private setRules(control: FormControl, rules: ValidatorFn[]): void {
    control.setValidators(rules);
    control.updateValueAndValidity();
  }
}
