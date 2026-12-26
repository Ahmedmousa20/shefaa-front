import { Component, ElementRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { AuthService } from '@/services/auth/auth.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

type AccountType = 'doctor' | 'assistant';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, InputText, FormFieldComponent, SegmentedComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private router = inject(Router);
  private authService = inject(AuthService);

  // The same page serves /login and /admin/login
  readonly isAdminLogin = inject(ActivatedRoute).snapshot.data['admin'] === true;
  readonly accountTypes: { label: string; value: AccountType }[] = [
    { label: 'AUTH.AS_DOCTOR', value: 'doctor' },
    { label: 'AUTH.AS_ASSISTANT', value: 'assistant' },
  ];
  readonly accountType = signal<AccountType | undefined>('doctor');

  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });
  showPassword = false;
  loading = false;
  errorMessage = '';

  onLogin(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(this.host.nativeElement);
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    const credentials = this.form.getRawValue();
    const login$ = this.isAdminLogin
      ? this.authService.loginAdmin(credentials)
      : this.accountType() === 'assistant'
        ? this.authService.loginAssistant(credentials)
        : this.authService.login(credentials);
    login$.subscribe({
      next: (session) => {
        this.authService.saveSession(session);
        this.router.navigate([this.isAdminLogin ? '/admin' : '/dashboard']);
      },
      error: (err) => {
        this.errorMessage = getApiErrorKey(err, 'LOGIN.ERROR_GENERIC');
        this.loading = false;
      },
    });
  }
}
