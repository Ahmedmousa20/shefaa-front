import { ChangeDetectorRef, Component, ElementRef, inject, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { RegisterModel } from '@/models/auth/register-model';
import { DayCountPipe } from '@/pipes/day-count.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { DoctorService } from '@/services/clinic/doctor.service';
import { TrialService } from '@/services/public/trial.service';
import { StepBarComponent } from '@/shared/step-bar/step-bar.component';
import { getApiErrorKey } from '@/utils/api-response';
import { PublishSuccessComponent } from './publish-success/publish-success.component';
import { StepAccountComponent } from './step-account/step-account.component';
import { StepClinicComponent } from './step-clinic/step-clinic.component';
import { StepPublishComponent } from './step-publish/step-publish.component';

// Errors that are fixed on the first step
const ACCOUNT_ERRORS = ['AUTH.EMAIL_ALREADY_EXISTS', 'AUTH.WEAK_PASSWORD', 'BOOKING.INVALID_MOBILE'];

// Sign-up: account, clinic, publish. Everything is sent once, on publish.
@Component({
  selector: 'app-register',
  imports: [
    TranslatePipe, DayCountPipe, StepBarComponent,
    StepAccountComponent, StepClinicComponent, StepPublishComponent, PublishSuccessComponent,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private doctorService = inject(DoctorService);
  private changeDetector = inject(ChangeDetectorRef);
  private title = viewChild.required<ElementRef<HTMLElement>>('title');

  protected readonly trialDays = inject(TrialService).days;
  protected readonly steps = ['AUTH.STEP_ACCOUNT', 'AUTH.STEP_CLINIC', 'AUTH.STEP_PUBLISH'];
  protected readonly titles = ['AUTH.START_FREE_TRIAL', 'AUTH.SETUP_CLINIC_TITLE', 'AUTH.PUBLISH_PAGE_TITLE', 'AUTH.PAGE_ONLINE'];
  protected readonly subtitles = ['AUTH.TRIAL_LENGTH', 'AUTH.SETUP_CLINIC_SUBTITLE', 'AUTH.PUBLISH_PAGE_SUBTITLE', 'AUTH.TRIAL_STARTED'];

  currentStep = 1;
  formData: Partial<RegisterModel> = {};
  photo: File | null = null;
  photoFailed = false;
  publishedSlug = '';
  isSubmitting = false;
  errorKey = '';

  protected get barStep(): number {
    return Math.min(this.currentStep, this.steps.length);
  }

  next(data: Partial<RegisterModel>): void {
    this.formData = { ...this.formData, ...data };
    this.goTo(this.currentStep + 1);
  }

  goBack(data: Partial<RegisterModel>): void {
    this.formData = { ...this.formData, ...data };
    this.goTo(this.currentStep - 1);
  }

  publish(data: Partial<RegisterModel>): void {
    this.formData = { ...this.formData, ...data };
    this.isSubmitting = true;
    this.errorKey = '';
    // Each step only completes when its form is valid, so every field is filled by now
    this.authService
      .register(this.formData as RegisterModel)
      .pipe(
        switchMap((session) => {
          this.authService.saveSession(session);
          return this.uploadPhoto().pipe(map((isSaved) => ({ session, isSaved })));
        })
      )
      .subscribe({
        next: ({ session, isSaved }) => {
          this.publishedSlug = session.slug;
          this.photoFailed = !isSaved;
          // The password isn't needed any more
          this.formData = {};
          this.isSubmitting = false;
          this.goTo(4);
        },
        error: (err) => {
          const errorKey = getApiErrorKey(err, 'COMMON.ERROR_OCCURRED');
          this.isSubmitting = false;
          if (ACCOUNT_ERRORS.includes(errorKey)) this.goTo(1);
          this.errorKey = errorKey;
        },
      });
  }

  // The account exists by now, so a photo that fails doesn't stop the sign-up
  private uploadPhoto(): Observable<boolean> {
    if (!this.photo) return of(true);
    return this.doctorService.uploadPhoto(this.photo).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  private goTo(step: number): void {
    this.errorKey = '';
    this.currentStep = step;
    this.changeDetector.detectChanges();
    window.scrollTo({ top: 0 });
    this.title().nativeElement.focus({ preventScroll: true });
  }
}
