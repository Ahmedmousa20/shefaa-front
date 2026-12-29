import { Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { AutoComplete } from 'primeng/autocomplete';
import { InputText } from 'primeng/inputtext';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { Gender } from '@/enums/gender.enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { Patient } from '@/models/clinic/patient';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { clinicToday } from '@/utils/clinic-day';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

@Component({
  selector: 'app-patient-modal',
  imports: [ReactiveFormsModule, TranslatePipe, AutoComplete, InputText, ToggleSwitch, DialogLayoutComponent, FormFieldComponent, SegmentedComponent],
  templateUrl: './patient-modal.component.html',
  styleUrl: './patient-modal.component.scss',
})
export class PatientModalComponent extends BasePopupComponent<Patient> {
  declare model: Patient;
  declare form: FormGroup;

  private data = inject<{ model: Patient; viewMode: ViewModeEnum }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected isCreateMode = true;
  protected readonly saving = signal(false);
  protected readonly today = clinicToday();
  protected readonly genders = [
    { label: 'PATIENTS.MALE', value: Gender.Male },
    { label: 'PATIENTS.FEMALE', value: Gender.Female },
    { label: 'PATIENTS.GENDER_UNKNOWN', value: null },
  ];

  override initPopup(): void {
    this.model = this.data.model;
    this.isCreateMode = this.data.viewMode === ViewModeEnum.CREATE;
  }

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
  }

  // A disease typed without Enter still counts
  protected addTyped(input: EventTarget | null): void {
    const box = input as HTMLInputElement;
    const disease = box.value?.trim();
    if (!disease) return;
    const control = this.form.get('chronicDiseases')!;
    if (!control.value.includes(disease)) control.setValue([...control.value, disease]);
    box.value = '';
  }

  override beforeSave(_: Patient, form: FormGroup): boolean {
    if (form.invalid) setTimeout(() => focusFirstInvalid(this.host.nativeElement));
    return form.valid;
  }

  override prepareModel(model: Patient, form: FormGroup): Patient {
    this.saving.set(true);
    return Object.assign(model.clone<Patient>(), form.value, { birthDate: form.value.birthDate || null });
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }

  override afterSave(): void {
    this.toastr.show('success', this.isCreateMode ? 'PATIENTS.ADDED' : 'COMMON.SAVED_SUCCESSFULLY');
  }
}
