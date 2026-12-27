import { Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { Assistant } from '@/models/clinic/assistant/assistant';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

@Component({
  selector: 'app-assistant-modal',
  imports: [ReactiveFormsModule, TranslatePipe, InputText, ToggleSwitch, DialogLayoutComponent, FormFieldComponent],
  templateUrl: './assistant-modal.component.html',
  styleUrl: './assistant-modal.component.scss',
})
export class AssistantModalComponent extends BasePopupComponent<Assistant> {
  declare model: Assistant;
  declare form: FormGroup;

  private data = inject<{ model: Assistant; viewMode: ViewModeEnum }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected isCreateMode = true;
  protected readonly saving = signal(false);
  protected readonly showPassword = signal(false);

  override initPopup(): void {
    this.model = this.data.model;
    this.isCreateMode = this.data.viewMode === ViewModeEnum.CREATE;
  }

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm(this.isCreateMode));
  }

  override beforeSave(_: Assistant, form: FormGroup): boolean {
    if (form.invalid) setTimeout(() => focusFirstInvalid(this.host.nativeElement));
    return form.valid;
  }

  override prepareModel(model: Assistant, form: FormGroup): Assistant {
    this.saving.set(true);
    return Object.assign(model.clone<Assistant>(), form.value);
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }

  override afterSave(): void {
    this.toastr.show('success', 'COMMON.SAVED_SUCCESSFULLY');
  }
}
