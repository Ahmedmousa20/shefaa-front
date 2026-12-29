import { Location, NgTemplateOutlet } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { Gender } from '@/enums/gender.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { DOCUMENT_TYPES } from '@/models/clinic/medical-document';
import { PatientRecord } from '@/models/clinic/patient-record';
import { AgePipe } from '@/pipes/age.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { MedicalFileService } from '@/services/clinic/medical-file.service';
import { PatientLinkService } from '@/services/clinic/patient-link.service';
import { PatientRecordService } from '@/services/clinic/patient-record.service';
import { LanguageService } from '@/services/shared/language.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { buildSections, RECORD_FILTERS, RecordSection } from '@/shared/medical-record/record-groups';
import { QrCodeComponent } from '@/shared/qr-code/qr-code.component';
import { clinicToday } from '@/utils/clinic-day';

// The medical record on A4 sheets, with the filters it was opened with. The browser prints it or saves it as a PDF.
@Component({
  selector: 'app-record-print',
  imports: [
    NgTemplateOutlet, TranslatePipe, AgePipe, LocaleDatePipe, LocaleNumberPipe, EmptyStateComponent, ListSkeletonComponent, QrCodeComponent,
  ],
  templateUrl: './record-print.component.html',
  styleUrl: './record-print.component.scss',
})
export class RecordPrintComponent {
  private route = inject(ActivatedRoute).snapshot;
  private files = inject(MedicalFileService);
  private destroyRef = inject(DestroyRef);
  protected readonly location = inject(Location);
  protected readonly language = inject(LanguageService);
  protected readonly user = toSignal(inject(AuthService).user$);

  private readonly filter = RECORD_FILTERS.find(({ value }) => String(value) === this.route.queryParamMap.get('type')) ?? RECORD_FILTERS[0];
  protected readonly filterLabel = this.filter.value === 'all' ? null : this.filter.label;
  protected readonly allSpecialties = this.route.queryParamMap.get('all') === 'true';
  protected readonly record = signal<PatientRecord | null>(null);
  // The address inside the QR code of the patient
  protected readonly link = signal('');
  protected readonly failed = signal(false);
  private readonly allSections = computed(() => buildSections(this.record()!, this.filter.value));
  protected readonly sections = computed(() => (this.allSpecialties ? this.allSections() : this.allSections().slice(0, 1)));
  protected readonly otherCount = computed(() =>
    this.allSpecialties ? 0 : this.allSections().slice(1).reduce((count, { groups }) => count + groups.length, 0)
  );
  // The addresses of the loaded pictures by file name. Null until all are here, so that none is missing on paper.
  protected readonly pictures = signal<Record<string, string> | null>(null);

  protected readonly today = clinicToday();
  protected readonly gender = Gender;
  protected readonly requestType = VisitRequestType;
  protected readonly visitType = VisitType;

  constructor() {
    this.destroyRef.onDestroy(() => Object.values(this.pictures() ?? {}).forEach((url) => URL.revokeObjectURL(url)));
    const patientId = Number(this.route.paramMap.get('id'));
    forkJoin({ record: inject(PatientRecordService).load(patientId), link: inject(PatientLinkService).getLink(patientId) })
      .pipe(
        switchMap(({ record, link }) => {
          this.record.set(record);
          this.link.set(link);
          return this.loadPictures(this.sections());
        }),
        takeUntilDestroyed()
      )
      .subscribe({
        next: (pictures) => this.pictures.set(pictures),
        error: () => this.failed.set(true),
      });
  }

  protected typeLabel(type: number): string {
    return DOCUMENT_TYPES.find(({ value }) => value === type)!.label;
  }

  protected isPdf(name: string): boolean {
    return name.endsWith('.pdf');
  }

  protected print(): void {
    window.print();
  }

  // A browser can't put the pages of a PDF inside the sheet, so those are only mentioned
  private loadPictures(sections: RecordSection[]): Observable<Record<string, string>> {
    const files = sections
      .flatMap(({ groups }) => groups)
      .flatMap(({ source, visit, showPrescription, documents }) => [
        ...(showPrescription ? visit!.prescription!.photos : []).map((name) => ({ name, path: source.photosPath })),
        ...documents.flatMap((document) => document.files).map((name) => ({ name, path: source.documentsPath })),
      ])
      .filter(({ name }) => !this.isPdf(name));
    if (!files.length) return of({});

    return forkJoin(
      files.map(({ name, path }) =>
        this.files.load(path, name).pipe(
          map((blob) => [name, URL.createObjectURL(blob)]),
          // The sheet says which one is missing
          catchError(() => of([name, '']))
        )
      )
    ).pipe(map((loaded) => Object.fromEntries(loaded)));
  }
}
