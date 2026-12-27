import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { Checkbox } from 'primeng/checkbox';
import { InputText } from 'primeng/inputtext';
import { ValidationErrorKeyEnum } from '@/enums/validation-error-key-enum';
import { InitialsPipe } from '@/pipes/initials.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { DoctorService } from '@/services/clinic/doctor.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

@Component({
  selector: 'app-account',
  imports: [FormsModule, ReactiveFormsModule, TranslatePipe, Checkbox, InputText, InitialsPipe, FormFieldComponent, PageHeaderComponent],
  templateUrl: './account.component.html',
  styleUrl: './account.component.scss',
})
export class AccountComponent {
  private authService = inject(AuthService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private toast = inject(ToastService);

  protected readonly user = toSignal(this.authService.user$);
  protected readonly email = signal('');
  protected readonly showPasswords = signal(false);
  protected readonly inputType = computed(() => (this.showPasswords() ? 'text' : 'password'));
  protected readonly saving = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    currentPassword: ['', [Validators.required, Validators.maxLength(72)]],
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72), this.differs('currentPassword', false, ValidationErrorKeyEnum.SAME_PASSWORD)]],
    confirmPassword: ['', [Validators.required, this.differs('newPassword', true, ValidationErrorKeyEnum.PASSWORD_MISMATCH)]],
  });

  constructor() {
    // The page works without the address
    inject(DoctorService).loadProfile().subscribe({ next: ({ email }) => this.email.set(email), error: () => {} });

    // The rules of one field read another, so they run again when that one changes
    const { currentPassword, newPassword, confirmPassword } = this.form.controls;
    currentPassword.valueChanges.subscribe(() => newPassword.updateValueAndValidity());
    newPassword.valueChanges.subscribe(() => confirmPassword.updateValueAndValidity());
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(this.host.nativeElement);
      return;
    }

    this.saving.set(true);
    const { currentPassword, newPassword } = this.form.getRawValue();
    this.authService
      .changePassword({ currentPassword, newPassword })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.form.reset();
          this.toast.show('success', 'ACCOUNT.PASSWORD_SAVED');
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }

  private differs(other: string, mustMatch: boolean, error: ValidationErrorKeyEnum) {
    return (control: AbstractControl): ValidationErrors | null => {
      const otherValue = control.parent?.get(other)?.value;
      if (!control.value || !otherValue) return null;
      return (control.value === otherValue) === mustMatch ? null : { [error]: true };
    };
  }
}
