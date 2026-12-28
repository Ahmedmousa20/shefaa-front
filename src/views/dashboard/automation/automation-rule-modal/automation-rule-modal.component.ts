import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { filter, switchMap } from 'rxjs';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { AUTOMATION_TRIGGERS, AUTOMATION_UNITS, AUTOMATION_VISIT_TYPES } from '@/constants/automation';
import { AutomationOffsetUnit, AutomationTrigger } from '@/enums/automation.enum';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { VisitType } from '@/enums/visit-type.enum';
import { AutomationRule } from '@/models/clinic/automation-rule';
import { MessagePreviewPipe } from '@/pipes/message-preview.pipe';
import { AutomationRuleService } from '@/services/clinic/automation-rule.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { MESSAGE_VARIABLES, MessageVariable } from '@/utils/message-variables';
import { wholeNumber } from '@/utils/validators';

@Component({
  selector: 'app-automation-rule-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, Select, Textarea,
    MessagePreviewPipe, DialogLayoutComponent, FormFieldComponent, SegmentedComponent,
  ],
  templateUrl: './automation-rule-modal.component.html',
  styleUrl: './automation-rule-modal.component.scss',
})
export class AutomationRuleModalComponent extends BasePopupComponent<AutomationRule> {
  declare model: AutomationRule;
  declare form: FormGroup;

  private data = inject<{ model: AutomationRule; viewMode: ViewModeEnum }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private service = inject(AutomationRuleService);
  private confirmation = inject(ConfirmationService);
  private textarea = viewChild.required<ElementRef<HTMLTextAreaElement>>('text');

  protected isCreateMode = true;
  protected readonly saving = signal(false);
  protected readonly variables = MESSAGE_VARIABLES;
  protected readonly Trigger = AutomationTrigger;
  protected readonly visitTypes = Object.entries(AUTOMATION_VISIT_TYPES).map(([value, { label }]) => ({ value: Number(value), label }));
  protected readonly triggers = this.toOptions(AUTOMATION_TRIGGERS);
  protected readonly units = this.toOptions(AUTOMATION_UNITS).reverse();

  override initPopup(): void {
    this.model = this.data.model;
    this.isCreateMode = this.data.viewMode === ViewModeEnum.CREATE;
    if (this.isCreateMode)
      Object.assign(this.model, {
        visitType: VisitType.Consultation,
        trigger: AutomationTrigger.BeforeAppointment,
        body: this.translate.instant('AUTOMATION.STARTING_TEXT'),
        isActive: true,
      });
  }

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
    this.checkOffset();
  }

  // The number is checked for its unit, and only with an event that has a time before it
  protected checkOffset(): void {
    const { trigger, offsetUnit } = this.form.getRawValue();
    const { min, max } = AUTOMATION_UNITS[offsetUnit as AutomationOffsetUnit];
    const offset = this.form.get('offsetValue')!;
    offset.setValidators(
      trigger === AutomationTrigger.BeforeAppointment ? [Validators.required, wholeNumber, Validators.min(min), Validators.max(max)] : null
    );
    offset.updateValueAndValidity();
  }

  // At the cursor, or in place of the selected text
  protected insert(variable: MessageVariable): void {
    const area = this.textarea().nativeElement;
    const { value, selectionStart: start, selectionEnd: end } = area;
    const space = start > 0 && !/\s/.test(value[start - 1]) ? ' ' : '';
    area.setRangeText(`${space}{${variable}}`, start, end, 'end');
    const control = this.form.get('body')!;
    const cursor = area.selectionEnd;
    control.setValue(area.value);
    control.markAsDirty();
    area.focus();
    area.setSelectionRange(cursor, cursor);
  }

  protected remove(): void {
    this.confirmation
      .open({ messages: ['AUTOMATION.DELETE_CONFIRM'], confirmText: 'COMMON.DELETE', cancelText: 'COMMON.BACK', danger: true })
      .afterClosed()
      .pipe(
        filter((result) => result === DIALOG_ENUM.OK),
        switchMap(() => this.service.delete(this.model.id))
      )
      .subscribe({
        next: () => {
          this.toastr.show('success', 'AUTOMATION.DELETED');
          this.dialogRef.close(DIALOG_ENUM.OK);
        },
        error: (error) => this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }

  override beforeSave(_: AutomationRule, form: FormGroup): boolean {
    if (form.invalid) setTimeout(() => focusFirstInvalid(this.host.nativeElement));
    return form.valid;
  }

  override prepareModel(model: AutomationRule, form: FormGroup): AutomationRule {
    this.saving.set(true);
    return Object.assign(model.clone<AutomationRule>(), form.getRawValue());
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }

  override afterSave(): void {
    this.toastr.show('success', 'COMMON.SAVED_SUCCESSFULLY');
  }

  private toOptions(items: Record<number, { label: string }>): { value: number; label: string }[] {
    return Object.entries(items).map(([value, { label }]) => ({ value: Number(value), label: this.translate.instant(label) }));
  }
}
