import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '@/services/shared/language.service';
import { SpecialtyService } from '@/services/clinic/lookup/specialty.service';

@Component({
  selector: 'app-step-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './step-account.component.html',
  styleUrl: './step-account.component.scss',
})
export class StepAccountComponent implements OnInit {
  @Output() stepComplete = new EventEmitter<any>();
  private fb = inject(FormBuilder);
  private specialtyService = inject(SpecialtyService);
  private languageService = inject(LanguageService);
  showPassword = false;

  form: FormGroup = this.fb.group({
    displayName: ['', Validators.required],
    specialtyId: [null, Validators.required],
    mobile: ['', [Validators.required, Validators.pattern(/^01\d{9}$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    whatsappOptIn: [true],
  });

  // Used only when the API list cannot be loaded: the ids must exist in lookup.specialties
  specialties = [
    { id: 1, name: 'SPECIALTIES.DENTISTRY' },
    { id: 2, name: 'SPECIALTIES.GENERAL_PRACTICE' },
    { id: 3, name: 'SPECIALTIES.INTERNAL_MEDICINE' },
    { id: 4, name: 'SPECIALTIES.ORTHOPEDICS' },
    { id: 5, name: 'SPECIALTIES.DERMATOLOGY' },
    { id: 6, name: 'SPECIALTIES.OPHTHALMOLOGY' },
    { id: 7, name: 'SPECIALTIES.PEDIATRICS' },
    { id: 8, name: 'SPECIALTIES.OBSTETRICS_GYNECOLOGY' },
    { id: 9, name: 'SPECIALTIES.ENT' },
  ];

  ngOnInit(): void {
    this.specialtyService.load().subscribe({
      next: (specialties) => {
        const active = specialties.filter((specialty) => specialty.isActive);
        if (!active.length) return;
        const language = this.languageService.getCurrentLanguage();
        this.specialties = active.map((s) => ({ id: s.id, name: s.getName(language) }));
      },
      error: () => {},
    });
  }

  onSubmit(): void {
    if (this.form.valid) this.stepComplete.emit(this.form.value);
  }
}
