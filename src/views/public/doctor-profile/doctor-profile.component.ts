import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PublicService } from '@/services/clinic/public.service';
import { LanguageService } from '@/services/shared/language.service';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { PublicDoctorProfile, PublicPageText } from '@/models/public/public-doctor-profile';

@Component({
  selector: 'app-doctor-profile',
  imports: [CommonModule, TranslateModule],
  templateUrl: './doctor-profile.component.html',
  styleUrl: './doctor-profile.component.scss',
})
export class DoctorProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private publicService = inject(PublicService);
  private languageService = inject(LanguageService);

  doctor: PublicDoctorProfile | null = null;
  loading = true;
  errorKey = '';

  get pageText(): PublicPageText | undefined {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? this.doctor?.pageTextAr
      : this.doctor?.pageTextEn;
  }

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) this.loadDoctor(slug);
  }

  private loadDoctor(slug: string): void {
    this.publicService.getDoctorProfile(slug).subscribe({
      next: (doctor) => { this.doctor = doctor; this.loading = false; },
      error: () => { this.errorKey = 'PUBLIC.DOCTOR_NOT_FOUND'; this.loading = false; },
    });
  }
}
