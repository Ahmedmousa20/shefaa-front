import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { InputText } from 'primeng/inputtext';
import { Referral } from '@/models/clinic/referral/referral';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { ReferralService } from '@/services/clinic/referral.service';
import { SubscriptionService } from '@/services/clinic/subscription.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

@Component({
  selector: 'app-tab-plan',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, InputText, LocaleNumberPipe, FormFieldComponent, ListSkeletonComponent],
  templateUrl: './tab-plan.component.html',
  styleUrl: './tab-plan.component.scss',
})
export class TabPlanComponent {
  private fb = inject(FormBuilder);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private referralService = inject(ReferralService);
  private toast = inject(ToastService);
  protected readonly plan = inject(PlanUsageService);

  private plans = signal<SubscriptionPlanInfo[]>([]);
  protected readonly price = computed(() => this.plans().find(({ id }) => id === this.plan.usage()?.plan)?.priceMonthly);
  protected readonly form: FormGroup = this.fb.group(new Referral().buildForm());
  protected readonly sending = signal(false);

  constructor() {
    // Without the prices the card still shows the plan and its limits
    inject(SubscriptionService).loadPlans().subscribe({ next: (plans) => this.plans.set(plans), error: () => {} });
  }

  protected send(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(this.host.nativeElement);
      return;
    }
    this.sending.set(true);
    this.referralService
      .create(Object.assign(new Referral(), this.form.value))
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: () => {
          this.form.reset(this.fb.group(new Referral().buildForm()).value);
          this.toast.show('success', 'REFERRAL.SENT');
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }
}
