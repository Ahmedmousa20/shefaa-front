import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, map, merge, Subject, switchMap } from 'rxjs';
import { PublicPatientRecord } from '@/models/clinic/public-patient-record';
import { PatientLinkService } from '@/services/clinic/patient-link.service';
import { LanguageService } from '@/services/shared/language.service';
import { ThemeService } from '@/services/shared/theme.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { RecordGroupComponent } from '@/shared/medical-record/record-group.component';
import { buildGroups, RECORD_FILTERS, RecordFilter, RecordSource } from '@/shared/medical-record/record-groups';
import { SegmentedComponent, SegmentedOption } from '@/shared/segmented/segmented.component';

// What the patient sees after scanning their QR code, without signing in. It opens on the doctor who printed the code.
@Component({
  selector: 'app-patient-record-page',
  imports: [TranslatePipe, BrandLogoComponent, EmptyStateComponent, ListSkeletonComponent, RecordGroupComponent, SegmentedComponent],
  templateUrl: './patient-record-page.component.html',
})
export class PatientRecordPageComponent {
  private readonly token = inject(ActivatedRoute).snapshot.paramMap.get('token')!;
  protected readonly language = inject(LanguageService);

  protected readonly state = signal<'loading' | 'ready' | 'invalid' | 'failed'>('loading');
  protected readonly record = signal<PublicPatientRecord | null>(null);
  protected readonly filter = signal<RecordFilter>('all');
  // The id of the chosen doctor, or 0 for all of them
  protected readonly doctorId = signal(0);
  protected readonly retry$ = new Subject<void>();
  protected readonly filters = RECORD_FILTERS;
  protected readonly doctorOptions = computed<SegmentedOption<number>[]>(() => [
    ...this.record()!.doctors.map(({ id, name }) => ({ label: name, value: id })),
    { label: 'RECORD.ALL_DOCTORS', value: 0 },
  ]);
  protected readonly sections = computed(() =>
    this.record()!
      .doctors.filter(({ id }) => !this.doctorId() || id === this.doctorId())
      .map((doctor) => ({ doctor, groups: buildGroups(doctor.visits, doctor.documents, this.filter(), this.source) }))
  );

  private readonly path = `public/patient-records/${this.token}`;
  private readonly source: RecordSource = {
    key: 'public', canEdit: false, isOtherDoctor: false, photosPath: `${this.path}/photos`, documentsPath: `${this.path}/documents`,
  };

  constructor() {
    inject(ThemeService).useLight();
    inject(Title).setTitle('Shefaa');
    // The address opens a medical record, so it must not reach search engines
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });

    const service = inject(PatientLinkService);
    merge([null], this.retry$)
      .pipe(
        map(() => this.state.set('loading')),
        switchMap(() =>
          service.open(this.token).pipe(
            catchError((error) => {
              this.state.set(error.status === 404 ? 'invalid' : 'failed');
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((record) => {
        this.record.set(record);
        this.doctorId.set(record.doctors[0].id);
        this.state.set('ready');
      });
  }
}
