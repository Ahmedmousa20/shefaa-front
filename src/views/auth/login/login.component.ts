import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@/services/auth/auth.service';
import { getApiErrorKey } from '@/utils/api-response';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  // The same page serves /login and /admin/login
  isAdminLogin = inject(ActivatedRoute).snapshot.data['admin'] === true;

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  loading = false;
  errorMessage = '';

  onLogin(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = '';
    const login$ = this.isAdminLogin
      ? this.authService.loginAdmin(this.form.value)
      : this.authService.login(this.form.value);
    login$.subscribe({
      next: (session) => {
        this.authService.saveSession(session);
        this.router.navigate([this.isAdminLogin ? '/admin' : '/dashboard']);
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = getApiErrorKey(err, 'LOGIN.ERROR_GENERIC');
        this.loading = false;
      },
    });
  }
}
