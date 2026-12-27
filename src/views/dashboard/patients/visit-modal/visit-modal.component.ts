import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { Textarea } from 'primeng/textarea';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { Visit } from '@/models/clinic/visit';
import { DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';

@Component({
  selector: 'app-visit-modal',
  imports: [ReactiveFormsModule, TranslatePipe, Textarea, DialogLayoutComponent, FormFieldComponent, SegmentedComponent],
  templateUrl: './visit-modal.component.html',
  styleUrl: './visit-modal.component.scss',
})
export class VisitModalComponent extends BasePopupComponent<Visit> {
  declare model: Visit;
  declare form: FormGroup;

  private data = inject<{ model: Visit }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private settings = inject(DoctorSettingService);

  protected readonly saving = signal(false);
  protected readonly isEmpty = signal(false);
  protected readonly brandings = [
    { label: 'SETTINGS.BRANDING_DOCTOR', value: PrescriptionBranding.Doctor },
    { label: 'SETTINGS.BRANDING_SHEFAA', value: PrescriptionBranding.Platform },
  ];

  override initPopup(): void {
    this.model = this.data.model;
  }

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
    this.form.valueChanges.subscribe(() => this.isEmpty.set(false));

    // A new prescription starts with the choice in the settings, unless the doctor already picked one here
    if (this.model.prescription) return;
    const branding = this.form.get('brandingType')!;
    this.settings.getPrescription().subscribe({
      next: ({ brandingType }) => branding.pristine && branding.setValue(brandingType),
      error: () => {},
    });
  }

  override beforeSave(_: Visit, form: FormGroup): boolean {
    const { notes, prescription } = form.value;
    this.isEmpty.set(!notes.trim() && !prescription.trim());
    return form.valid && !this.isEmpty();
  }

  override prepareModel(model: Visit, form: FormGroup): Visit {
    this.saving.set(true);
    const { notes, prescription, brandingType } = form.value;
    return Object.assign(model.clone<Visit>(), {
      notes,
      prescription: prescription.trim() ? { content: prescription, brandingType } : null,
    });
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }

  override afterSave(): void {
    this.toastr.show('success', 'COMMON.SAVED_SUCCESSFULLY');
  }
}
