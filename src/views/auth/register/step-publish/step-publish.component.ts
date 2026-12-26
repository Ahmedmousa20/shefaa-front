import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { AuthService } from '@/services/auth/auth.service';

@Component({
  selector: 'app-step-publish',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './step-publish.component.html',
  styleUrl: './step-publish.component.scss',
})
export class StepPublishComponent {
  @Output() stepComplete = new EventEmitter<any>();
  @Output() goBack = new EventEmitter<void>();
  @Input() isSubmitting = false;

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private slugCheck$ = new Subject<string>();

  slugAvailable: boolean | null = null;
  checkingSlug = false;

  form: FormGroup = this.fb.group({
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    pageTemplate: [0],
  });

  templates = [
    { value: 0, name: 'AUTH.TEMPLATE_BASIC', desc: 'AUTH.TEMPLATE_BASIC_DESC' },
    { value: 1, name: 'AUTH.TEMPLATE_CLINICAL', desc: 'AUTH.TEMPLATE_CLINICAL_DESC' },
    { value: 2, name: 'AUTH.TEMPLATE_STUDIO', desc: 'AUTH.TEMPLATE_STUDIO_DESC' },
  ];

  constructor() {
    this.slugCheck$.pipe(debounceTime(500), distinctUntilChanged()).subscribe(slug => {
      if (slug.length < 3) { this.slugAvailable = null; return; }
      this.checkingSlug = true;
      this.authService.checkSlug(slug).subscribe({
        next: (res: any) => { this.slugAvailable = res?.data ?? false; this.checkingSlug = false; },
        error: () => { this.slugAvailable = null; this.checkingSlug = false; },
      });
    });
  }

  onSlugChange(): void {
    const slug = this.form.get('slug')?.value;
    this.slugCheck$.next(slug);
  }

  onSubmit(): void {
    if (this.form.valid && this.slugAvailable !== false) this.stepComplete.emit(this.form.value);
  }
}
