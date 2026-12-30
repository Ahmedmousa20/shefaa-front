import { Location, NgTemplateOutlet } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { forkJoin, Observable, switchMap } from 'rxjs';
import { Gender } from '@/enums/gender.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { DOCUMENT_TYPES } from '@/models/clinic/medical-document';
import { PatientRecord } from '@/models/clinic/patient-record';
import { ReadPrescription } from '@/models/clinic/prescription';
import { AgePipe } from '@/pipes/age.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { isPdf, MedicalFileService } from '@/services/clinic/medical-file.service';
import { PatientLinkService } from '@/services/clinic/patient-link.service';
import { PatientRecordService } from '@/services/clinic/patient-record.service';
import { LanguageService } from '@/services/shared/language.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { buildSections, RECORD_FILTERS, RecordGroup, RecordSection } from '@/shared/medical-record/record-groups';
import { PrescriptionItemsComponent } from '@/shared/prescription-items/prescription-items.component';
import { QrCodeComponent } from '@/shared/qr-code/qr-code.component';
import { clinicToday } from '@/utils/clinic-day';

// A picture without anything typed. A PDF is only mentioned on the sheet.
function isPhotoOnly({ content, items, photos }: ReadPrescription): boolean {
  return !content && !items.length && photos.some((name) => !isPdf(name));
}

// The medical record on A4 sheets, with the filters it was opened with. The browser prints it or saves it as a PDF.
@Component({
  selector: 'app-record-print',
  imports: [
    NgTemplateOutlet, TranslatePipe, AgePipe, LocaleDatePipe, LocaleNumberPipe, EmptyStateComponent, ListSkeletonComponent, PrescriptionItemsComponent, QrCodeComponent,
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
  protected readonly sections = computed(() => {
    const filled = this.allSections().filter(({ groups }) => groups.length);
    // An empty specialty would take a page of its own
    return this.allSpecialties && filled.length ? filled : this.allSections().slice(0, 1);
  });
  // The sections with their visits by doctor: the signed-in doctor first
  protected readonly parts = computed(() =>
    this.sections().map(({ specialty, groups }) => {
      const byDoctor = new Map<number, RecordGroup[]>();
      for (const group of groups) {
        const number = group.doctorNumber ?? 0;
        byDoctor.set(number, [...(byDoctor.get(number) ?? []), group]);
      }
      const doctors = [...byDoctor]
        .sort(([a], [b]) => Number(b === 0) - Number(a === 0))
        .map(([number, doctorGroups]) => ({
          number,
          name: number ? this.record()!.shared.doctorNames![number - 1] : this.user()?.displayName,
          groups: doctorGroups,
        }));
      return { specialty, doctors };
    })
  );
  // Its photo needs a page of its own, so the first page keeps only the patient and the index
  protected readonly startsWithPhoto = computed(() => {
    const first = this.parts()[0].doctors[0]?.groups[0];
    return !!first?.showPrescription && isPhotoOnly(first.visit!.prescription!);
  });
  protected readonly hasIndex = computed(() => this.parts().flatMap(({ doctors }) => doctors).length > 1);
  protected readonly otherCount = computed(() =>
    this.allSpecialties ? 0 : this.allSections().slice(1).reduce((count, { groups }) => count + groups.length, 0)
  );
  // The addresses of the loaded pictures by file name. Null until all are here, so that none is missing on paper.
  protected readonly pictures = signal<Record<string, string> | null>(null);

  protected readonly today = clinicToday();
  protected readonly gender = Gender;
  protected readonly requestType = VisitRequestType;
  protected readonly visitType = VisitType;
  protected readonly isPdf = isPdf;
  protected readonly isPhotoOnly = isPhotoOnly;

  constructor() {
    this.destroyRef.onDestroy(() => Object.values(this.pictures() ?? {}).forEach((url) => URL.revokeObjectURL(url)));
    const patientId = Number(this.route.paramMap.get('id'));
    forkJoin({ record: inject(PatientRecordService).load(patientId, true), link: inject(PatientLinkService).getLink(patientId) })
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

  // A plain "#id" link is what a saved PDF turns into a link between its pages. On the screen it would open the home page.
  protected scrollTo(event: Event, id: string): void {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView();
  }

  protected print(): void {
    window.print();
  }

  // PDFs are only mentioned on the sheet
  private loadPictures(sections: RecordSection[]): Observable<Record<string, string>> {
    const files = sections
      .flatMap(({ groups }) => groups)
      .flatMap(({ source, visit, showPrescription, documents }) => [
        ...(showPrescription ? visit!.prescription!.photos : []).map((name) => ({ name, path: source.photosPath })),
        ...documents.flatMap((document) => document.files).map((name) => ({ name, path: source.documentsPath })),
      ])
      .filter(({ name }) => !isPdf(name));
    return this.files.loadPictures(files);
  }
}
