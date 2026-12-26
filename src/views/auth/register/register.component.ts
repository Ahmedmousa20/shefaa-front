import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { StepAccountComponent } from './step-account/step-account.component';
import { StepClinicComponent } from './step-clinic/step-clinic.component';
import { StepPublishComponent } from './step-publish/step-publish.component';
import { PublishSuccessComponent } from './publish-success/publish-success.component';
import { AuthService } from '@/services/auth/auth.service';
import { RegisterModel } from '@/models/auth/register-model';
import { getApiErrorKey } from '@/utils/api-response';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, TranslatePipe, StepAccountComponent, StepClinicComponent, StepPublishComponent, PublishSuccessComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentStep = 1;
  formData: Partial<RegisterModel> = {};
  publishedSlug = '';
  isSubmitting = false;
  errorKey = '';

  steps = [
    'AUTH.STEP_ACCOUNT',
    'AUTH.STEP_CLINIC',
    'AUTH.STEP_PUBLISH',
  ];

  onStepAccountComplete(data: Partial<RegisterModel>): void {
    this.formData = { ...this.formData, ...data };
    this.currentStep = 2;
  }

  onStepClinicComplete(data: Partial<RegisterModel>): void {
    this.formData = { ...this.formData, ...data };
    this.currentStep = 3;
  }

  onStepPublishComplete(data: Partial<RegisterModel>): void {
    this.formData = { ...this.formData, ...data };
    this.isSubmitting = true;
    this.errorKey = '';
    // Each step only completes when its form is valid, so every field is filled by now
    this.authService.register(this.formData as RegisterModel).subscribe({
      next: (session) => {
        this.authService.saveSession(session);
        this.publishedSlug = session.slug;
        this.currentStep = 4;
        this.isSubmitting = false;
      },
      error: (err) => {
        this.errorKey = getApiErrorKey(err, 'COMMON.ERROR_OCCURRED');
        this.isSubmitting = false;
      },
    });
  }

  goBack(): void {
    if (this.currentStep > 1) this.currentStep--;
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
