import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, map, merge, Subject, switchMap } from 'rxjs';
import { PatientRecord } from '@/models/clinic/patient-record';
import { AgePipe } from '@/pipes/age.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { PatientRecordService } from '@/services/clinic/patient-record.service';
import { SharedService } from '@/services/shared.service';
import { LanguageService } from '@/services/shared/language.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { RecordGroupComponent } from '@/shared/medical-record/record-group.component';
import { buildSections, RECORD_FILTERS, RecordFilter } from '@/shared/medical-record/record-groups';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { SamePersonComponent } from './same-person/same-person.component';

// The whole medical record of one patient by specialty. It opens on the specialty of the doctor who is looking.
@Component({
  selector: 'app-patient-record',
  imports: [
    RouterLink, TranslatePipe, AgePipe, LocaleNumberPipe, EmptyStateComponent, ListSkeletonComponent, RecordGroupComponent, SamePersonComponent,
    SegmentedComponent,
  ],
  templateUrl: './patient-record.component.html',
})
export class PatientRecordComponent {
  private service = inject(PatientRecordService);
  private dialogs = inject(ClinicDialogsService);
  protected readonly language = inject(LanguageService);

  protected readonly state = signal<'loading' | 'ready' | 'missing' | 'failed'>('loading');
  protected readonly record = signal<PatientRecord | null>(null);
  protected readonly filter = signal<RecordFilter>('all');
  protected readonly allSpecialties = signal(false);
  private readonly allSections = computed(() => buildSections(this.record()!, this.filter()));
  protected readonly sections = computed(() => (this.allSpecialties() ? this.allSections() : this.allSections().slice(0, 1)));
  // How much the specialty filter hides
  protected readonly otherCount = computed(() => this.allSections().slice(1).reduce((count, { groups }) => count + groups.length, 0));
  protected readonly retry$ = new Subject<void>();
  protected readonly filters = RECORD_FILTERS;

  constructor() {
    const route = inject(ActivatedRoute);
    const opened$ = merge(route.paramMap, this.retry$).pipe(map(() => this.state.set('loading')));
    merge(opened$, inject(SharedService).clinicDataSaved$)
      .pipe(
        switchMap(() => this.load(Number(route.snapshot.paramMap.get('id')))),
        takeUntilDestroyed()
      )
      .subscribe((record) => {
        this.record.set(record);
        this.state.set('ready');
      });
  }

  protected addDocument(): void {
    const { id, name } = this.record()!.patient;
    this.dialogs.addDocument({ patient: { id, name } });
  }

  private load(id: number) {
    return this.service.load(id).pipe(
      catchError((error) => {
        this.state.set(error.status === 404 ? 'missing' : 'failed');
        return EMPTY;
      })
    );
  }
}
