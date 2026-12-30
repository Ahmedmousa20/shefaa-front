import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { AdminCity } from '@/models/admin/admin-city';
import { AdminSpecialty } from '@/models/admin/admin-specialty';
import { Governorate } from '@/models/clinic/lookup/governorate';
import { AlertService } from '@/services/shared/alert.service';
import { getApiErrorKey } from '@/utils/api-response';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';

type Lookup = AdminCity | AdminSpecialty;

// Adds or edits a city or a specialty; the governorate shows only for a city
@Component({
  selector: 'app-lookup-modal',
  imports: [FormFieldComponent, InputTextModule, Select, ReactiveFormsModule, TranslateModule],
  templateUrl: './lookup-modal.component.html',
  styleUrl: './lookup-modal.component.scss',
})
export class LookupModalComponent extends BasePopupComponent<Lookup> {
  private data = inject(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private alertService = inject(AlertService);

  model: Lookup = this.data.model;
  declare form: FormGroup;
  governorates: Governorate[] = this.data.lookups?.['governorates'] ?? [];
  nameField = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';
  titleKey = `ADMIN.${this.model.id ? 'EDIT' : 'NEW'}_${this.model instanceof AdminCity ? 'CITY' : 'SPECIALTY'}`;

  // Turning it off opens the records of its patients again
  wasSensitive = this.model instanceof AdminSpecialty && this.model.isSensitive;

  override initPopup(): void {}

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
  }

  override beforeSave(_model: Lookup, form: FormGroup): boolean {
    return form.valid;
  }

  override prepareModel(model: Lookup, form: FormGroup): Lookup {
    return Object.assign(model, form.value);
  }

  override afterSave(): void {
    this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] });
  }

  override saveFail(error: Error): void {
    this.alertService.showErrorMessage({ messages: [getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')] });
  }
}
