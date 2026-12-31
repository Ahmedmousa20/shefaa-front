import { Component, inject, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { SubscriptionStatus } from '@/enums/subscription-status.enum';
import { AdminPlan } from '@/models/admin/admin-plan';
import { AdminSubscription } from '@/models/admin/admin-subscription';
import { LocaleNamePipe } from '@/pipes/locale-name.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { PlanDurationPipe } from '@/pipes/plan-duration.pipe';
import { AdminSubscriptionService } from '@/services/admin/admin-subscription.service';
import { AlertService } from '@/services/shared/alert.service';
import { LanguageService } from '@/services/shared/language.service';
import { getApiErrorKey } from '@/utils/api-response';

@Component({
  selector: 'app-subscription-review-modal',
  imports: [Select, ReactiveFormsModule, TranslateModule, LocaleNamePipe, LocaleNumberPipe, PlanDurationPipe],
  templateUrl: './subscription-review-modal.component.html',
  styleUrl: './subscription-review-modal.component.scss',
})
export class SubscriptionReviewModalComponent implements OnDestroy {
  private dialogRef = inject(MatDialogRef);
  private subscriptionService = inject(AdminSubscriptionService);
  private alertService = inject(AlertService);
  private sanitizer = inject(DomSanitizer);
  private data = inject(MAT_DIALOG_DATA);
  private language = inject(LanguageService);
  private objectUrl?: string;

  subscription: AdminSubscription = this.data.model;
  direction = this.language.getDirection();
  nameField = this.language.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';
  canReject = this.subscription.status === SubscriptionStatus.PendingReview;
  receiptUrl?: SafeUrl;
  receiptFailed = false;
  saving = false;

  // A hidden plan stays here only for the doctor who asked for it or is on it
  plans = (this.data.lookups.plans as AdminPlan[]).filter(
    ({ id, isTrial, isActive }) => !isTrial && (isActive || id === this.subscription.requestedPlan || id === this.subscription.plan)
  );
  requestedPlan = this.findPlan(this.subscription.requestedPlan);

  form: FormGroup = inject(FormBuilder).group({
    // The trial isn't a plan to pay for, so the admin has to choose one
    plan: [this.subscription.requestedPlan || this.subscription.plan || null, Validators.required],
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

  get chosenPlan(): AdminPlan | undefined {
    return this.findPlan(this.form.value.plan);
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

  private findPlan(planId?: number | null): AdminPlan | undefined {
    return this.plans.find(({ id }) => id === planId);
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
