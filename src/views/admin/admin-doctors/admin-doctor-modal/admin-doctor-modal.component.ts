import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { PageTemplate } from '@/enums/page-template.enum';
import { GovernorateCities } from '@/models/clinic/lookup/governorate';
import { Specialty } from '@/models/clinic/lookup/specialty';
import { AdminDoctorService } from '@/services/admin/admin-doctor.service';
import { CityService } from '@/services/clinic/lookup/city.service';
import { AlertService } from '@/services/shared/alert.service';
import { LanguageService } from '@/services/shared/language.service';
import { getApiErrorKey } from '@/utils/api-response';

// The hours that the registration page suggests: every day but Friday
const DEFAULT_WORKING_DAYS = [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
  dayOfWeek,
  isActive: dayOfWeek !== 6,
  fromTime: '05:00 PM',
  toTime: '10:00 PM',
}));

@Component({
  selector: 'app-admin-doctor-modal',
  imports: [InputTextModule, Select, ReactiveFormsModule, TranslateModule],
  templateUrl: './admin-doctor-modal.component.html',
  styleUrl: './admin-doctor-modal.component.scss',
})
export class AdminDoctorModalComponent {
  private dialogRef = inject(MatDialogRef);
  private doctorService = inject(AdminDoctorService);
  private alertService = inject(AlertService);
  private languageService = inject(LanguageService);

  specialties: Specialty[] = inject(MAT_DIALOG_DATA).lookups?.['specialties'] ?? [];
  governorates: GovernorateCities[] = [];
  direction = this.languageService.getDirection();
  nameField = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';
  submitted = false;
  saving = false;

  // The same rules as the registration page
  form: FormGroup = inject(FormBuilder).group({
    displayName: ['', [Validators.required, Validators.maxLength(200)]],
    specialtyId: [null, Validators.required],
    email: ['', [Validators.required, Validators.email]],
    mobile: ['', [Validators.required, Validators.pattern(/^01\d{9}$/)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/), Validators.maxLength(100)]],
    clinicName: ['', [Validators.required, Validators.maxLength(200)]],
    cityId: [null],
    address: ['', [Validators.required, Validators.maxLength(500)]],
    yearsOfExperience: [0],
    consultationFee: [200, [Validators.required, Validators.min(0)]],
    followupFee: [36, [Validators.required, Validators.min(0)]],
  });

  constructor() {
    inject(CityService).loadByGovernorate().subscribe({
      next: (governorates) => (this.governorates = governorates),
      error: () => {},
    });
  }

  save(): void {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) return;

    this.saving = true;
    const value = this.form.value;
    this.doctorService
      .register({
        ...value,
        yearsOfExperience: value.yearsOfExperience ?? 0,
        // The doctor agrees to WhatsApp messages in person, not the admin
        whatsappOptIn: false,
        workingDays: DEFAULT_WORKING_DAYS,
        pageTemplate: PageTemplate.Basic,
      })
      .subscribe({
        next: () => {
          this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] });
          this.dialogRef.close(DIALOG_ENUM.OK);
        },
        error: (err) => {
          this.saving = false;
          const key = getApiErrorKey(err, 'COMMON.ERROR_OCCURRED');
          // An email in use has its own key, so what is left is the page address
          this.alertService.showErrorMessage({ messages: [key === 'COMMON.CONFLICT' ? 'AUTH.URL_TAKEN' : key] });
        },
      });
  }

  close(): void {
    this.dialogRef.close();
  }
}
