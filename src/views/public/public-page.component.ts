import { DOCUMENT } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, combineLatest, EMPTY, map, startWith, Subject, switchMap, tap } from 'rxjs';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { PublicDoctorProfile } from '@/models/public/public-doctor-profile';
import { PublicService } from '@/services/clinic/public.service';
import { LanguageService } from '@/services/shared/language.service';
import { ThemeService } from '@/services/shared/theme.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { DoctorProfileComponent } from './doctor-profile/doctor-profile.component';

// A doctor's page behind /d/{slug}
@Component({
  selector: 'app-public-page',
  imports: [TranslatePipe, DoctorProfileComponent, EmptyStateComponent],
  templateUrl: './public-page.component.html',
  styleUrl: './public-page.component.scss',
})
export class PublicPageComponent {
  private document = inject(DOCUMENT);
  private publicService = inject(PublicService);
  private title = inject(Title);
  private meta = inject(Meta);
  private languageService = inject(LanguageService);
  private language = toSignal(this.languageService.languageChanged$);

  protected readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('slug') ?? '')), { initialValue: '' });
  protected readonly doctor = signal<PublicDoctorProfile | null>(null);
  protected readonly error = signal<'missing' | 'failed' | null>(null);
  protected readonly reload$ = new Subject<void>();

  constructor() {
    inject(ThemeService).useLight();
    combineLatest([inject(ActivatedRoute).paramMap, this.reload$.pipe(startWith(null))])
      .pipe(
        tap(() => this.error.set(null)),
        switchMap(([params]) =>
          this.publicService.getDoctorProfile(params.get('slug') ?? '').pipe(
            catchError((error: HttpErrorResponse) => {
              this.error.set(error.status === 404 ? 'missing' : 'failed');
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((doctor) => this.doctor.set(doctor));

    effect(() => this.describePage());
  }

  // The name in the browser tab and in shared links
  private describePage(): void {
    this.language();
    const doctor = this.doctor();
    if (!doctor) return;
    const isArabic = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;
    const specialty = isArabic ? (doctor.specialtyNameAr ?? doctor.specialtyName) : doctor.specialtyName;
    const text = isArabic ? doctor.pageTextAr : doctor.pageTextEn;
    const title = `${doctor.displayName} | ${specialty}`;
    const description = text?.bio || doctor.bio?.slice(0, 160) || title;
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    if (doctor.photoUrl) this.meta.updateTag({ property: 'og:image', content: new URL(doctor.photoUrl, this.document.baseURI).href });
  }
}
