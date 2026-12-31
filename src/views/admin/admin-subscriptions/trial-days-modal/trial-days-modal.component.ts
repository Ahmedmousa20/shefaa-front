import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { AdminSubscription } from '@/models/admin/admin-subscription';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AdminSubscriptionService } from '@/services/admin/admin-subscription.service';
import { TrialService } from '@/services/public/trial.service';
import { AlertService } from '@/services/shared/alert.service';
import { LanguageService } from '@/services/shared/language.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { getApiErrorKey } from '@/utils/api-response';
import { wholeNumber } from '@/utils/validators';

const DAY_MS = 86_400_000;

// The length of one doctor's trial, or without a subscription the default for new doctors
@Component({
  selector: 'app-trial-days-modal',
  imports: [FormFieldComponent, InputTextModule, LocaleDatePipe, ReactiveFormsModule, TranslatePipe],
  templateUrl: './trial-days-modal.component.html',
  styleUrl: './trial-days-modal.component.scss',
})
export class TrialDaysModalComponent {
  private dialogRef = inject(MatDialogRef);
  private subscriptionService = inject(AdminSubscriptionService);
  private trialService = inject(TrialService);
  private alertService = inject(AlertService);

  protected readonly subscription: AdminSubscription | null = inject(MAT_DIALOG_DATA).model;
  protected readonly direction = inject(LanguageService).getDirection();
  protected saving = false;

  protected readonly days = new FormControl(this.currentDays(), {
    validators: [Validators.required, Validators.min(1), Validators.max(365), wholeNumber],
  });
  protected readonly form = new FormGroup({ days: this.days });

  // The day that the trial ends with the typed length
  protected get endsAt(): Date | null {
    if (!this.subscription?.activatedAt || this.days.invalid) return null;
    return new Date(Date.parse(this.subscription.activatedAt) + Number(this.days.value) * DAY_MS);
  }

  protected get endsNow(): boolean {
    return !!this.endsAt && this.endsAt.getTime() <= Date.now();
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) return;

    this.saving = true;
    const days = Number(this.days.value);
    const request = this.subscription
      ? this.subscriptionService.setTrialDays(this.subscription.id, days)
      : this.subscriptionService.setDefaultTrialDays(days);
    request.subscribe({
      next: () => {
        if (!this.subscription) this.trialService.days.set(days);
        this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] });
        this.dialogRef.close(DIALOG_ENUM.OK);
      },
      error: (err) => {
        this.saving = false;
        this.alertService.showErrorMessage({ messages: [getApiErrorKey(err, 'COMMON.ERROR_OCCURRED')] });
      },
    });
  }

  protected close(): void {
    this.dialogRef.close();
  }

  private currentDays(): number {
    const { activatedAt, expiresAt } = this.subscription ?? {};
    return activatedAt && expiresAt
      ? Math.round((Date.parse(expiresAt) - Date.parse(activatedAt)) / DAY_MS)
      : this.trialService.days();
  }
}
