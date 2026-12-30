import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, merge, Subject, switchMap } from 'rxjs';
import { MedicalDocument } from '@/models/clinic/medical-document';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { MedicalDocumentService } from '@/services/clinic/medical-document.service';
import { SharedService } from '@/services/shared.service';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { DocumentCardComponent } from '../document-card/document-card.component';

const SHOWN_AT_FIRST = 3;

// The papers of one patient, with a button that adds one
@Component({
  selector: 'app-patient-documents',
  imports: [TranslatePipe, ListSkeletonComponent, DocumentCardComponent],
  templateUrl: './patient-documents.component.html',
})
export class PatientDocumentsComponent {
  readonly patient = input.required<{ id: number; name: string }>();
  // The visit that a new document belongs to
  readonly appointmentId = input<number>();

  private service = inject(MedicalDocumentService);
  private dialogs = inject(ClinicDialogsService);

  // Null while loading
  protected readonly documents = signal<MedicalDocument[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly showAll = signal(false);
  protected readonly shown = computed(() => (this.showAll() ? this.documents() : this.documents()?.slice(0, SHOWN_AT_FIRST)) ?? []);
  protected readonly retry$ = new Subject<void>();

  constructor() {
    const patientId = computed(() => this.patient().id);
    merge(toObservable(patientId), inject(SharedService).clinicDataSaved$, this.retry$)
      .pipe(
        switchMap(() => {
          this.failed.set(false);
          return this.service.getByPatient(patientId()).pipe(
            catchError(() => {
              this.failed.set(true);
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe((documents) => this.documents.set(documents));
  }

  protected add(): void {
    const { id, name } = this.patient();
    this.dialogs.addDocument({ patient: { id, name }, appointmentId: this.appointmentId() });
  }
}
