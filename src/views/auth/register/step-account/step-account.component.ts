import { Component, ElementRef, inject, input, OnInit, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Checkbox } from 'primeng/checkbox';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { RegisterModel } from '@/models/auth/register-model';
import { Specialty } from '@/models/clinic/lookup/specialty';
import { SpecialtyService } from '@/services/clinic/lookup/specialty.service';
import { LanguageService } from '@/services/shared/language.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { egyptianMobile, notBlank } from '@/utils/validators';

@Component({
  selector: 'app-step-account',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, Checkbox, InputText, Select, FormFieldComponent],
  templateUrl: './step-account.component.html',
  styleUrl: './step-account.component.scss',
})
export class StepAccountComponent implements OnInit {
  // What was typed before, when coming back to this step
  readonly data = input<Partial<RegisterModel>>({});
  readonly stepComplete = output<Partial<RegisterModel>>();

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private specialtyService = inject(SpecialtyService);
  protected readonly language = inject(LanguageService);

  showPassword = false;
  specialties: Specialty[] = [];
  loadingSpecialties = false;
  specialtiesFailed = false;

  readonly form = new FormGroup({
    displayName: new FormControl('', { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(200)] }),
    specialtyId: new FormControl<number | null>(null, Validators.required),
    mobile: new FormControl('', { nonNullable: true, validators: [Validators.required, egyptianMobile] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(200)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)] }),
    whatsappOptIn: new FormControl(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    this.form.patchValue(this.data());
    this.loadSpecialties();
  }

  loadSpecialties(): void {
    this.loadingSpecialties = true;
    this.specialtiesFailed = false;
    this.specialtyService.load().subscribe({
      next: (specialties) => {
        this.specialties = specialties.filter((specialty) => specialty.isActive);
        this.loadingSpecialties = false;
      },
      error: () => {
        this.specialtiesFailed = true;
        this.loadingSpecialties = false;
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(this.host.nativeElement);
      return;
    }
    this.stepComplete.emit(this.form.getRawValue() as Partial<RegisterModel>);
  }
}
