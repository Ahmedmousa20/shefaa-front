import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, forkJoin, map, merge, Subject, switchMap } from 'rxjs';
import { MedicalDocumentType } from '@/enums/medical-document-type.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { MedicalDocument } from '@/models/clinic/medical-document';
import { Patient } from '@/models/clinic/patient';
import { isPrintable } from '@/models/clinic/prescription';
import { Visit } from '@/models/clinic/visit';
import { AgePipe } from '@/pipes/age.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { MedicalDocumentService } from '@/services/clinic/medical-document.service';
import { PatientService } from '@/services/clinic/patient.service';
import { VisitService } from '@/services/clinic/visit.service';
import { SharedService } from '@/services/shared.service';
import { DocumentCardComponent } from '@/shared/documents/document-card/document-card.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PrescriptionViewComponent } from '@/shared/prescription-view/prescription-view.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { buildRecord, RecordFilter } from './record-groups';

// The whole medical record of one patient, newest first: each visit with its papers, and the papers without a visit
@Component({
  selector: 'app-patient-record',
  imports: [
    RouterLink, TranslatePipe, AgePipe, LocaleDatePipe, DocumentCardComponent, EmptyStateComponent, ListSkeletonComponent,
    PrescriptionViewComponent, SegmentedComponent,
  ],
  templateUrl: './patient-record.component.html',
})
export class PatientRecordComponent {
  private patientService = inject(PatientService);
  private visitService = inject(VisitService);
  private documentService = inject(MedicalDocumentService);
  private dialogs = inject(ClinicDialogsService);

  protected readonly state = signal<'loading' | 'ready' | 'missing' | 'failed'>('loading');
  protected readonly patient = signal<Patient | null>(null);
  private readonly visits = signal<Visit[]>([]);
  private readonly documents = signal<MedicalDocument[]>([]);
  protected readonly filter = signal<RecordFilter>('all');
  protected readonly groups = computed(() => buildRecord(this.visits(), this.documents(), this.filter()));
  protected readonly retry$ = new Subject<void>();

  protected readonly isPrintable = isPrintable;
  protected readonly requestType = VisitRequestType;
  protected readonly visitType = VisitType;
  protected readonly filters: { label: string; value: RecordFilter }[] = [
    { label: 'COMMON.ALL', value: 'all' },
    { label: 'RECORD.PRESCRIPTIONS', value: MedicalDocumentType.Prescription },
    { label: 'RECORD.LABS', value: MedicalDocumentType.Lab },
    { label: 'RECORD.RADIOLOGY', value: MedicalDocumentType.Radiology },
  ];

  constructor() {
    const route = inject(ActivatedRoute);
    const opened$ = merge(route.paramMap, this.retry$).pipe(map(() => this.state.set('loading')));
    merge(opened$, inject(SharedService).clinicDataSaved$)
      .pipe(
        switchMap(() => this.load(Number(route.snapshot.paramMap.get('id')))),
        takeUntilDestroyed()
      )
      .subscribe(({ patient, visits, documents }) => {
        this.patient.set(patient);
        this.visits.set(visits);
        this.documents.set(documents);
        this.state.set('ready');
      });
  }

  protected addDocument(): void {
    const { id, name } = this.patient()!;
    this.dialogs.addDocument({ patient: { id, name } });
  }

  private load(id: number) {
    return forkJoin({
      patient: this.patientService.getById(id),
      visits: this.visitService.getByPatient(id),
      documents: this.documentService.getByPatient(id),
    }).pipe(
      catchError((error) => {
        this.state.set(error.status === 404 ? 'missing' : 'failed');
        return EMPTY;
      })
    );
  }
}
