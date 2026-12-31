import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { PlanDurationUnit } from '@/enums/plan-duration-unit.enum';
import { AdminPlan } from '@/models/admin/admin-plan';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { TrialService } from '@/services/public/trial.service';
import { AlertService } from '@/services/shared/alert.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { getApiErrorKey } from '@/utils/api-response';

// Adds or edits a plan. The trial has a number of days instead of a price and a length.
@Component({
  selector: 'app-plan-modal',
  imports: [ReactiveFormsModule, TranslatePipe, InputTextModule, Select, FormFieldComponent, LocaleNumberPipe],
  templateUrl: './plan-modal.component.html',
  styleUrl: './plan-modal.component.scss',
})
export class PlanModalComponent extends BasePopupComponent<AdminPlan> {
  private fb = inject(FormBuilder);
  private alertService = inject(AlertService);
  private trialService = inject(TrialService);

  model: AdminPlan = inject(MAT_DIALOG_DATA).model;
  declare form: FormGroup;

  protected readonly titleKey = this.model.isNew ? 'ADMIN.NEW_PLAN' : 'ADMIN.EDIT_PLAN';
  protected readonly units = [PlanDurationUnit.Week, PlanDurationUnit.Month, PlanDurationUnit.Year].map((value) => ({
    value,
    label: this.translate.instant(`ADMIN.DURATION_UNIT_${value}`),
  }));
  protected readonly limits = [
    { name: 'branchesLimit', label: 'ADMIN.BRANCHES_COUNT' },
    { name: 'assistantsLimit', label: 'ADMIN.ASSISTANTS' },
    { name: 'whatsAppMessagesLimit', label: 'ADMIN.MONTHLY_MESSAGES' },
    { name: 'automationsLimit', label: 'ADMIN.AUTOMATIONS' },
    { name: 'patientsLimit', label: 'ADMIN.PATIENTS' },
  ];

  override initPopup(): void {}

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
  }

  override beforeSave(_model: AdminPlan, form: FormGroup): boolean {
    return form.valid;
  }

  override prepareModel(model: AdminPlan, form: FormGroup): AdminPlan {
    return Object.assign(model, form.value);
  }

  override afterSave(plan: AdminPlan): void {
    if (plan.trialDays) this.trialService.days.set(plan.trialDays);
    this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] });
  }

  override saveFail(error: Error): void {
    this.alertService.showErrorMessage({ messages: [getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')] });
  }
}
