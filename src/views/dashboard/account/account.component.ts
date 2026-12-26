import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@/services/auth/auth.service';

@Component({
  selector: 'app-account',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './account.component.html',
  styleUrl: './account.component.scss',
})
export class AccountComponent {
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  form: FormGroup = this.fb.group({
    current_password: ['', Validators.required],
    new_password: ['', [Validators.required, Validators.minLength(8)]],
    confirm_password: ['', Validators.required],
  });

  get doctorName(): string { return this.authService.getUser().value?.displayName ?? ''; }

  onSubmit(): void {
    if (this.form.valid) { /* TODO: call change password API */ }
  }
}
