import { Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, forkJoin, map, of } from 'rxjs';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { isPrintable } from '@/models/clinic/prescription';
import { Visit } from '@/models/clinic/visit';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { DoctorService } from '@/services/clinic/doctor.service';
import { VisitService } from '@/services/clinic/visit.service';
import { LanguageService } from '@/services/shared/language.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';

// An A5 sheet with the heading the doctor chose: the platform's or their own name
@Component({
  selector: 'app-prescription-print',
  imports: [TranslatePipe, LocaleDatePipe, BrandLogoComponent, EmptyStateComponent],
  templateUrl: './prescription-print.component.html',
  styleUrl: './prescription-print.component.scss',
})
export class PrescriptionPrintComponent {
  protected readonly location = inject(Location);
  protected readonly language = inject(LanguageService);
  protected readonly user = toSignal(inject(AuthService).user$);
  protected readonly visit = signal<Visit | null>(null);
  protected readonly qualifications = signal<string[]>([]);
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

  constructor() {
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
        map((loaded) => (isPrintable(loaded.visit) ? loaded : null)),
        catchError(() => of(null)),
        takeUntilDestroyed()
      )
      .subscribe((loaded) => {
        this.failed.set(!loaded);
        if (!loaded) return;
        this.visit.set(loaded.visit);
        this.qualifications.set(loaded.qualifications);
      });
  }

  protected print(): void {
    window.print();
  }
}
