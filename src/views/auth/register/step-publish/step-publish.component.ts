import { Component, ElementRef, inject, input, OnInit, output } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { RadioButton } from 'primeng/radiobutton';
import { catchError, filter, map, Observable, of, startWith, switchMap, take, timer } from 'rxjs';
import { ValidationErrorKeyEnum } from '@/enums/validation-error-key-enum';
import { RegisterModel } from '@/models/auth/register-model';
import { AuthService } from '@/services/auth/auth.service';
import { PublicUrlService } from '@/services/shared/public-url.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { HumanCheckComponent } from '@/shared/human-check/human-check.component';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { pageSlug } from '@/utils/validators';

@Component({
  selector: 'app-step-publish',
  imports: [ReactiveFormsModule, TranslatePipe, RadioButton, FormFieldComponent, HumanCheckComponent],
  templateUrl: './step-publish.component.html',
  styleUrl: './step-publish.component.scss',
})
export class StepPublishComponent implements OnInit {
  // What was typed before, when coming back to this step
  readonly data = input<Partial<RegisterModel>>({});
  readonly isSubmitting = input(false);
  readonly stepComplete = output<Partial<RegisterModel>>();
  readonly goBack = output<Partial<RegisterModel>>();

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private authService = inject(AuthService);
  protected readonly urls = inject(PublicUrlService);

  readonly slug = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, pageSlug],
    asyncValidators: [(control) => this.checkAvailability(control)],
  });
  readonly form = new FormGroup({
    slug: this.slug,
    pageTemplate: new FormControl(0, { nonNullable: true }),
  });

  readonly templates = [
    { value: 0, name: 'AUTH.TEMPLATE_BASIC', desc: 'AUTH.TEMPLATE_BASIC_DESC' },
    { value: 1, name: 'AUTH.TEMPLATE_CLINICAL', desc: 'AUTH.TEMPLATE_CLINICAL_DESC' },
    { value: 2, name: 'AUTH.TEMPLATE_STUDIO', desc: 'AUTH.TEMPLATE_STUDIO_DESC' },
  ];

  ngOnInit(): void {
    const { slug, pageTemplate } = this.data();
    this.form.patchValue({ slug: slug ?? '', pageTemplate: pageTemplate ?? 0 });
  }

  // A link has small letters and no spaces. Its errors show while typing.
  onInput(): void {
    const value = this.slug.value.toLowerCase().replace(/\s+/g, '-');
    if (value !== this.slug.value) this.slug.setValue(value);
    this.slug.markAsTouched();
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    // The link may still be on its way to the server and back
    this.form.statusChanges
      .pipe(startWith(this.form.status), filter((status) => status !== 'PENDING'), take(1))
      .subscribe((status) => {
        if (status === 'VALID') this.stepComplete.emit(this.form.getRawValue());
        else focusFirstInvalid(this.host.nativeElement);
      });
  }

  private checkAvailability(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(400).pipe(
      switchMap(() => this.authService.checkSlug(control.value)),
      map((isAvailable) => (isAvailable ? null : { [ValidationErrorKeyEnum.SLUG_TAKEN]: true })),
      catchError(() => of({ [ValidationErrorKeyEnum.SLUG_UNCHECKED]: true }))
    );
  }
}
