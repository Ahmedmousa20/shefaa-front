import { Location } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { hasWrittenPart, isPrintable } from '@/models/clinic/prescription';
import { Visit } from '@/models/clinic/visit';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { DoctorService } from '@/services/clinic/doctor.service';
import { isPdf, MedicalFileService } from '@/services/clinic/medical-file.service';
import { VisitService } from '@/services/clinic/visit.service';
import { LanguageService } from '@/services/shared/language.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PrescriptionItemsComponent } from '@/shared/prescription-items/prescription-items.component';

// A5 sheets: one for each photo of a paper prescription, and one for what was typed, with the heading the doctor chose:
// the platform's or their own name
@Component({
  selector: 'app-prescription-print',
  imports: [TranslatePipe, LocaleDatePipe, BrandLogoComponent, EmptyStateComponent, ListSkeletonComponent, PrescriptionItemsComponent],
  templateUrl: './prescription-print.component.html',
  styleUrl: './prescription-print.component.scss',
})
export class PrescriptionPrintComponent {
  protected readonly location = inject(Location);
  protected readonly language = inject(LanguageService);
  protected readonly user = toSignal(inject(AuthService).user$);
  protected readonly visit = signal<Visit | null>(null);
  protected readonly qualifications = signal<string[]>([]);
  // The addresses of the loaded photos by file name
  protected readonly pictures = signal<Record<string, string>>({});
  protected readonly failed = signal(false);
  protected readonly requestGroups = computed(() =>
    [
      { title: 'VISITS.LABS', type: VisitRequestType.Lab },
      { title: 'VISITS.RADIOLOGY', type: VisitRequestType.Radiology },
    ]
      .map(({ title, type }) => ({ title, requests: this.visit()?.requests.filter(({ requestType }) => requestType === type) ?? [] }))
      .filter(({ requests }) => requests.length)
  );
  protected readonly branding = PrescriptionBranding;
  protected readonly hasWrittenPart = hasWrittenPart;
  protected readonly isPdf = isPdf;

  constructor() {
    inject(DestroyRef).onDestroy(() => Object.values(this.pictures()).forEach((url) => URL.revokeObjectURL(url)));
    const files = inject(MedicalFileService);
    const visitId = Number(inject(ActivatedRoute).snapshot.paramMap.get('visitId'));
    forkJoin({
      visit: inject(VisitService).getById(visitId),
      // The sheet is still usable without them
      qualifications: inject(DoctorService).loadProfile().pipe(
        map((doctor) => doctor.qualifications),
        catchError(() => of<string[]>([]))
      ),
    })
      .pipe(
        switchMap((loaded) => {
          if (!isPrintable(loaded.visit)) return of(null);
          const photos = (loaded.visit.prescription?.photos ?? []).filter((name) => !isPdf(name));
          return files.loadPictures(photos.map((name) => ({ path: 'prescriptions/photos', name }))).pipe(map((pictures) => ({ ...loaded, pictures })));
        }),
        catchError(() => of(null)),
        takeUntilDestroyed()
      )
      .subscribe((loaded) => {
        this.failed.set(!loaded);
        if (!loaded) return;
        this.visit.set(loaded.visit);
        this.qualifications.set(loaded.qualifications);
        this.pictures.set(loaded.pictures);
      });
  }

  protected print(): void {
    window.print();
  }
}
