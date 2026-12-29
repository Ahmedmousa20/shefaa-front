import { Component, inject, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Select } from 'primeng/select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionStatus } from '@/enums/subscription-status.enum';
import { AdminSubscription } from '@/models/admin/admin-subscription';
import { AdminSubscriptionService } from '@/services/admin/admin-subscription.service';
import { AlertService } from '@/services/shared/alert.service';
import { LanguageService } from '@/services/shared/language.service';
import { getApiErrorKey } from '@/utils/api-response';

@Component({
  selector: 'app-subscription-review-modal',
  imports: [Select, ReactiveFormsModule, TranslateModule],
  templateUrl: './subscription-review-modal.component.html',
  styleUrl: './subscription-review-modal.component.scss',
})
export class SubscriptionReviewModalComponent implements OnDestroy {
  private dialogRef = inject(MatDialogRef);
  private subscriptionService = inject(AdminSubscriptionService);
  private alertService = inject(AlertService);
  private translate = inject(TranslateService);
  private sanitizer = inject(DomSanitizer);
  private objectUrl?: string;

  subscription: AdminSubscription = inject(MAT_DIALOG_DATA).model;
  direction = inject(LanguageService).getDirection();
  canReject = this.subscription.status === SubscriptionStatus.PendingReview;
  receiptUrl?: SafeUrl;
  receiptFailed = false;
  saving = false;

  plans = [SubscriptionPlan.Starter, SubscriptionPlan.Pro, SubscriptionPlan.Clinic].map((value) => ({
    value,
    label: this.translate.instant('ADMIN.PLAN_' + value),
  }));
  cycles = [
    { value: 0, label: this.translate.instant('COMMON.MONTHLY') },
    { value: 1, label: this.translate.instant('COMMON.ANNUAL') },
  ];

  form: FormGroup = inject(FormBuilder).group({
    // The trial isn't a plan to pay for, so the admin has to choose one
    plan: [this.subscription.requestedPlan || this.subscription.plan || null, Validators.required],
    billingCycle: [this.subscription.requestedBillingCycle ?? this.subscription.billingCycle, Validators.required],
  });

  constructor() {
    if (!this.subscription.hasReceipt) return;
    this.subscriptionService.loadReceipt(this.subscription.id).subscribe({
      next: (image) => {
        this.objectUrl = URL.createObjectURL(image);
        this.receiptUrl = this.sanitizer.bypassSecurityTrustUrl(this.objectUrl);
      },
      error: () => (this.receiptFailed = true),
    });
  }

  ngOnDestroy(): void {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
  }

  activate(): void {
    if (this.form.valid) this.save(this.subscriptionService.activate(this.subscription.id, this.form.value));
  }

  reject(): void {
    this.save(this.subscriptionService.reject(this.subscription.id));
  }

  close(): void {
    this.dialogRef.close();
  }

  private save(request: Observable<boolean>): void {
    this.saving = true;
    request.subscribe({
      next: () => {
        this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] });
        this.dialogRef.close(DIALOG_ENUM.OK);
      },
      error: (err) => {
        this.saving = false;
        this.alertService.showErrorMessage({ messages: [getApiErrorKey(err, 'COMMON.ERROR_OCCURRED')] });
      },
    });
  }
}
