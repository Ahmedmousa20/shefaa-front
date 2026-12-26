import { Component, ElementRef, inject, input, OnDestroy, OnInit, output } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Checkbox } from 'primeng/checkbox';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { RegisterModel } from '@/models/auth/register-model';
import { GovernorateCities } from '@/models/clinic/lookup/governorate';
import { CityService } from '@/services/clinic/lookup/city.service';
import { LanguageService } from '@/services/shared/language.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { TimeSelectComponent } from '@/shared/time-select/time-select.component';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { workingHours } from '@/utils/validators';

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PHOTO_MAX_BYTES = 4 * 1024 * 1024;
const FRIDAY = 6;

@Component({
  selector: 'app-step-clinic',
  imports: [ReactiveFormsModule, TranslatePipe, Checkbox, InputText, Select, FormFieldComponent, TimeSelectComponent],
  templateUrl: './step-clinic.component.html',
  styleUrl: './step-clinic.component.scss',
})
export class StepClinicComponent implements OnInit, OnDestroy {
  // What was typed before, when coming back to this step
  readonly data = input<Partial<RegisterModel>>({});
  readonly photo = input<File | null>(null);
  readonly photoChange = output<File | null>();
  readonly stepComplete = output<Partial<RegisterModel>>();
  readonly goBack = output<Partial<RegisterModel>>();

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private cityService = inject(CityService);
  private language = inject(LanguageService);

  governorates: GovernorateCities[] = [];
  citiesFailed = false;
  photoUrl: string | null = null;
  photoError = '';

  readonly days = [
    { key: 0, name: 'COMMON.SATURDAY' },
    { key: 1, name: 'COMMON.SUNDAY' },
    { key: 2, name: 'COMMON.MONDAY' },
    { key: 3, name: 'COMMON.TUESDAY' },
    { key: 4, name: 'COMMON.WEDNESDAY' },
    { key: 5, name: 'COMMON.THURSDAY' },
    { key: FRIDAY, name: 'COMMON.FRIDAY' },
  ];

  readonly workingDays = new FormArray(
    this.days.map(
      (day) =>
        new FormGroup(
          {
            dayOfWeek: new FormControl(day.key, { nonNullable: true }),
            isActive: new FormControl(day.key !== FRIDAY, { nonNullable: true }),
            fromTime: new FormControl('05:00 PM', { nonNullable: true }),
            toTime: new FormControl('10:00 PM', { nonNullable: true }),
          },
          workingHours
        )
    )
  );

  readonly form = new FormGroup({
    clinicName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(200)] }),
    address: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(500)] }),
    cityId: new FormControl<number | null>(null),
    yearsOfExperience: new FormControl<number | null>(0, [Validators.min(0), Validators.max(80)]),
    consultationFee: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(1000000)]),
    followupFee: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(1000000)]),
    workingDays: this.workingDays,
  });

  get nameField(): string {
    return this.language.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';
  }

  get value(): Partial<RegisterModel> {
    // A cleared number input is null, and the API needs a number
    const value = this.form.getRawValue();
    return { ...value, yearsOfExperience: value.yearsOfExperience ?? 0 } as Partial<RegisterModel>;
  }

  ngOnInit(): void {
    const { displayName, clinicName, address, ...data } = this.data();
    // Most clinics carry the doctor's name
    this.form.patchValue({ ...data, clinicName: clinicName ?? displayName ?? '', address: address ?? '' });
    this.showPhoto(this.photo());
    this.cityService.loadByGovernorate().subscribe({
      next: (governorates) => (this.governorates = governorates),
      // The city is optional: registration goes on without the list
      error: () => (this.citiesFailed = true),
    });
  }

  ngOnDestroy(): void {
    this.showPhoto(null);
  }

  onPhoto(photoInput: HTMLInputElement): void {
    const file = photoInput.files?.[0];
    // So that choosing the same file again is noticed
    photoInput.value = '';
    if (!file) return;

    this.photoError = !PHOTO_TYPES.includes(file.type) ? 'AUTH.PHOTO_TYPE' : file.size > PHOTO_MAX_BYTES ? 'AUTH.PHOTO_SIZE' : '';
    if (!this.photoError) this.setPhoto(file);
  }

  setPhoto(file: File | null): void {
    this.showPhoto(file);
    this.photoChange.emit(file);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(this.host.nativeElement);
      return;
    }
    this.stepComplete.emit(this.value);
  }

  private showPhoto(file: File | null): void {
    if (this.photoUrl) URL.revokeObjectURL(this.photoUrl);
    this.photoUrl = file && URL.createObjectURL(file);
  }
}
