import { Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { Branch } from '@/models/clinic/branch';
import { GovernorateCities } from '@/models/clinic/lookup/governorate';
import { CityService } from '@/services/clinic/lookup/city.service';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { WorkingHoursComponent } from '@/shared/working-hours/working-hours.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

@Component({
  selector: 'app-branch-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, Select, ToggleSwitch,
    DialogLayoutComponent, FormFieldComponent, WorkingHoursComponent,
  ],
  templateUrl: './branch-modal.component.html',
  styleUrl: './branch-modal.component.scss',
})
export class BranchModalComponent extends BasePopupComponent<Branch> {
  declare model: Branch;
  declare form: FormGroup;

  private data = inject<{ model: Branch; viewMode: ViewModeEnum }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private cityService = inject(CityService);

  protected isCreateMode = true;
  protected readonly saving = signal(false);
  protected readonly governorates = signal<GovernorateCities[]>([]);
  protected readonly citiesFailed = signal(false);
  protected readonly nameField = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';

  override initPopup(): void {
    this.model = this.data.model;
    this.isCreateMode = this.data.viewMode === ViewModeEnum.CREATE;
    this.cityService.loadByGovernorate().subscribe({
      next: (governorates) => this.governorates.set(governorates),
      error: () => this.citiesFailed.set(true),
    });
  }

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
  }

  protected get workingDays(): any {
    return this.form.get('workingDays');
  }

  override beforeSave(_: Branch, form: FormGroup): boolean {
    if (form.invalid) setTimeout(() => focusFirstInvalid(this.host.nativeElement));
    return form.valid;
  }

  override prepareModel(model: Branch, form: FormGroup): Branch {
    this.saving.set(true);
    return Object.assign(model.clone<Branch>(), form.getRawValue());
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }

  override afterSave(): void {
    this.toastr.show('success', 'COMMON.SAVED_SUCCESSFULLY');
  }
}
