import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { Patient } from '@/models/clinic/patient';
import { AuthService } from '@/services/auth/auth.service';
import { AlertService } from '@/services/shared/alert.service';
import { ViewModeEnum } from '@/enums/view-mode-enum';

@Component({
  selector: 'app-patient-modal',
  imports: [CommonModule, InputTextModule, Select, ReactiveFormsModule, TranslateModule],
  templateUrl: './patient-modal.component.html',
  styleUrl: './patient-modal.component.scss',
})
export class PatientModalComponent extends BasePopupComponent<Patient> implements OnInit {
  declare model: Patient;
  declare form: FormGroup;
  alertService = inject(AlertService);
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  genders = [
    { label: this.translate.instant('PATIENTS.MALE'), value: 0 },
    { label: this.translate.instant('PATIENTS.FEMALE'), value: 1 },
  ];
  isCreateMode = false;
  declare viewMode: ViewModeEnum;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) { super(); }

  get nameControl() { return this.form.get('name') as FormControl; }
  get mobileControl() { return this.form.get('mobile') as FormControl; }

  override saveFail(error: Error): void {}
  override prepareModel(model: Patient, form: FormGroup): Patient | Observable<Patient> {
    this.model = Object.assign(model, { ...form.value });
    // The API saves the patient under the doctor id of the body, not of the token
    this.model.fkDoctorId ??= this.authService.getUser().value!.doctorId;
    return this.model;
  }
  override initPopup() {
    this.model = this.data.model;
    this.viewMode = this.data.viewMode;
    this.isCreateMode = this.viewMode === ViewModeEnum.CREATE;
  }
  override buildForm() { this.form = this.fb.group(this.model.buildForm()); }
  beforeSave(model: Patient, form: FormGroup) { return form.valid; }
  afterSave() { this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] }); }
}
