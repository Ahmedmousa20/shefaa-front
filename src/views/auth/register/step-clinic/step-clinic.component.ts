import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '@/services/shared/language.service';
import { CityService } from '@/services/clinic/lookup/city.service';
import { GovernorateCities } from '@/models/clinic/lookup/governorate';

@Component({
  selector: 'app-step-clinic',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './step-clinic.component.html',
  styleUrl: './step-clinic.component.scss',
})
export class StepClinicComponent implements OnInit {
  @Output() stepComplete = new EventEmitter<any>();
  @Output() goBack = new EventEmitter<void>();
  private fb = inject(FormBuilder);
  private cityService = inject(CityService);

  language = inject(LanguageService).getCurrentLanguage();
  governorates: GovernorateCities[] = [];

  days = [
    { key: 0, name: 'COMMON.SATURDAY' },
    { key: 1, name: 'COMMON.SUNDAY' },
    { key: 2, name: 'COMMON.MONDAY' },
    { key: 3, name: 'COMMON.TUESDAY' },
    { key: 4, name: 'COMMON.WEDNESDAY' },
    { key: 5, name: 'COMMON.THURSDAY' },
    { key: 6, name: 'COMMON.FRIDAY' },
  ];

  form: FormGroup = this.fb.group({
    clinicName: ['', Validators.required],
    address: ['', Validators.required],
    // Only narrows the city list down; the API needs the city alone
    governorate: [null],
    cityId: [null],
    yearsOfExperience: [0],
    consultationFee: [200, [Validators.required, Validators.min(0)]],
    followupFee: [36, [Validators.required, Validators.min(0)]],
    workingDays: this.fb.array(this.days.map(d =>
      this.fb.group({
        dayOfWeek: [d.key],
        isActive: [d.key !== 6],
        fromTime: ['05:00 PM'],
        toTime: ['10:00 PM'],
      })
    )),
  });

  get workingDaysArray(): FormArray { return this.form.get('workingDays') as FormArray; }

  ngOnInit(): void {
    this.cityService.loadByGovernorate().subscribe({
      next: (governorates) => (this.governorates = governorates),
      // The city is optional: registration goes on without the list
      error: () => {},
    });
  }

  onSubmit(): void {
    if (!this.form.valid) return;
    // A cleared number input is null, and the API needs a number
    const { yearsOfExperience, governorate, ...value } = this.form.value;
    this.stepComplete.emit({ ...value, yearsOfExperience: yearsOfExperience ?? 0 });
  }
}
