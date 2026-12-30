import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Textarea } from 'primeng/textarea';
import { catchError, EMPTY, forkJoin, map, merge, of, Subject, switchMap } from 'rxjs';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { Gender } from '@/enums/gender.enum';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { HasUnsavedChanges } from '@/guards/unsaved-changes-guard';
import { Appointment } from '@/models/clinic/appointment';
import { Patient } from '@/models/clinic/patient';
import { isPrintable, PrescriptionItem } from '@/models/clinic/prescription';
import { Visit } from '@/models/clinic/visit';
import { AgePipe } from '@/pipes/age.pipe';
import { InitialsPipe } from '@/pipes/initials.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { PatientService } from '@/services/clinic/patient.service';
import { VisitService } from '@/services/clinic/visit.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { PatientDocumentsComponent } from '@/shared/documents/patient-documents/patient-documents.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { MedicalFilesComponent } from '@/shared/medical-files/medical-files.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { TagInputComponent } from '@/shared/tag-input/tag-input.component';
import { getApiErrorKey } from '@/utils/api-response';
import { ConsultationCardComponent } from './consultation-card/consultation-card.component';
import { PrescriptionEditorComponent } from './prescription-editor/prescription-editor.component';

const LAST_VISITS_SHOWN = 3;

// Everything the doctor writes during an examination, on one page: the notes, the prescription,
// the requests and the consultation. They are saved together.
@Component({
  selector: 'app-visit',
  imports: [
    ReactiveFormsModule, RouterLink, TranslatePipe, Textarea, AgePipe, InitialsPipe, LocaleDatePipe, LocaleTimePipe,
    EmptyStateComponent, FormFieldComponent, ListSkeletonComponent, MedicalFilesComponent, SegmentedComponent, TagInputComponent,
    ConsultationCardComponent, PatientDocumentsComponent, PrescriptionEditorComponent,
  ],
  templateUrl: './visit.component.html',
  styleUrl: './visit.component.scss',
  host: { '(window:beforeunload)': 'warnBeforeUnload($event)' },
})
export class VisitComponent implements HasUnsavedChanges {
  // Given by the current visit page. On its own, this page reads the appointment from the link.
  readonly appointmentId = input<number>();
  // Someone else ended the visit while it was open here
  readonly hasEnded = input(false);
  readonly finished = output<void>();

  private appointmentService = inject(AppointmentService);
  private patientService = inject(PatientService);
  private settings = inject(DoctorSettingService);
  private visitService = inject(VisitService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private readonly prescriptionEditor = viewChild(PrescriptionEditorComponent);
  private readonly consultation = viewChild(ConsultationCardComponent);
  private readonly photoPicker = viewChild(MedicalFilesComponent);

  protected readonly state = signal<'loading' | 'ready' | 'notStarted' | 'missing' | 'failed'>('loading');
  protected readonly appointment = signal<Appointment | null>(null);
  protected readonly patient = signal<Patient | null>(null);
  protected readonly visit = signal<Visit | null>(null);
  protected readonly otherVisits = signal<Visit[]>([]);
  protected readonly items = signal<PrescriptionItem[]>([]);
  protected readonly photos = signal<string[]>([]);
  // The way the prescription is entered. Both ways are saved together.
  protected readonly tab = signal<'photo' | 'typed'>('photo');
  // The number says that a tab has something in it
  protected readonly tabs = computed(() => [
    { label: 'PRESCRIPTION.PHOTO', value: 'photo' as const, icon: 'pi-camera', count: this.photos().length || undefined },
    { label: 'PRESCRIPTION.TYPED', value: 'typed' as const, icon: 'pi-pencil', count: this.items().length || undefined },
  ]);
  protected readonly busy = signal<'save' | 'print' | 'finish' | null>(null);
  protected readonly retry$ = new Subject<void>();

  protected readonly isCompleted = computed(
    () => this.hasEnded() || this.appointment()?.status === AppointmentStatus.Completed
  );
  protected readonly lastVisits = computed(() => this.otherVisits().slice(0, LAST_VISITS_SHOWN));
  protected readonly lastItems = computed(
    () => this.otherVisits().find((visit) => visit.prescription?.items.length)?.prescription!.items ?? []
  );

  protected readonly gender = Gender;
  protected readonly brandings = [
    { label: 'SETTINGS.BRANDING_DOCTOR', value: PrescriptionBranding.Doctor },
    { label: 'SETTINGS.BRANDING_SHEFAA', value: PrescriptionBranding.Platform },
  ];
  protected readonly form = inject(FormBuilder).nonNullable.group({
    notes: ['', [Validators.maxLength(5000)]],
    labs: [[] as string[]],
    radiology: [[] as string[]],
    brandingType: [PrescriptionBranding.Doctor],
  });
  // The page as it was loaded or last saved, to know if something changed
  private savedText = '';

  constructor() {
    const route = inject(ActivatedRoute);
    merge(toObservable(this.appointmentId), this.retry$)
      .pipe(
        switchMap(() => this.load(this.appointmentId() ?? Number(route.snapshot.paramMap.get('appointmentId')))),
        takeUntilDestroyed()
      )
      .subscribe(({ appointment, patient, visits, branding }) => {
        const visit = visits.find(({ fkAppointmentId }) => fkAppointmentId === appointment.id) ?? null;
        this.appointment.set(appointment);
        this.patient.set(patient);
        this.otherVisits.set(visits.filter((other) => other !== visit));
        this.show(visit, branding);
        this.tab.set(this.items().length && !this.photos().length ? 'typed' : 'photo');
      });
  }

  hasUnsavedChanges(): boolean {
    if (this.state() !== 'ready') return false;
    return this.photoPicker()!.uploading() > 0 || this.prescriptionEditor()!.hasOpenDrug() || this.toText() !== this.savedText;
  }

  protected warnBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) event.preventDefault();
  }

  protected save(): void {
    this.saveThen('save', () => this.toast.show('success', 'COMMON.SAVED_SUCCESSFULLY'));
  }

  protected saveAndPrint(): void {
    this.saveThen('print', (visit) => {
      if (isPrintable(visit)) this.router.navigate(['/dashboard/prescription', visit.id]);
      else this.toast.show('info', 'VISITS.NOTHING_TO_PRINT');
    });
  }

  // An examination can end without anything written
  protected finish(): void {
    if (!this.visit() && !this.hasUnsavedChanges()) this.complete();
    else this.saveThen('finish', () => this.complete());
  }

  private complete(): void {
    this.busy.set('finish');
    this.appointmentService.changeStatus(this.appointment()!.id, 'complete').subscribe({
      next: () => {
        this.toast.show('success', 'VISITS.FINISHED');
        this.finished.emit();
        // The next patient. Inside the current visit page this changes nothing.
        this.router.navigate(['/dashboard/current-visit']);
      },
      error: (error) => this.fail(error),
    });
  }

  private saveThen(action: 'save' | 'print' | 'finish', done: (visit: Visit) => void): void {
    if (this.busy()) return;
    if (this.photoPicker()!.uploading()) {
      this.toast.show('info', 'FILES.WAIT');
      return;
    }
    const isDrugReady = this.prescriptionEditor()!.commitOpenDrug();
    const isConsultationReady = this.consultation()!.validate();
    if (!isDrugReady || !isConsultationReady || this.form.invalid) {
      this.form.markAllAsTouched();
      if (!isDrugReady) this.tab.set('typed');
      this.toast.show('error', 'COMMON.VALIDATION_ERROR');
      return;
    }

    this.busy.set(action);
    this.toVisit().save().subscribe({
      next: (visit) => {
        this.busy.set(null);
        this.show(visit, this.form.controls.brandingType.value);
        // After the saved page is on the screen, so that leaving it doesn't ask about changes
        setTimeout(() => done(visit));
      },
      error: (error) => {
        this.fail(error);
        this.consultation()!.reloadSlots();
      },
    });
  }

  private fail(error: unknown): void {
    this.busy.set(null);
    this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }

  private toVisit(): Visit {
    const { notes, labs, radiology, brandingType } = this.form.getRawValue();
    const items = this.items();
    const photos = this.photos();
    return Object.assign(new Visit(), {
      id: this.visit()?.id,
      fkAppointmentId: this.appointment()!.id,
      notes: notes.trim(),
      prescription: items.length || photos.length ? { items, photos, brandingType } : null,
      requests: [
        ...labs.map((name) => ({ requestType: VisitRequestType.Lab, name })),
        ...radiology.map((name) => ({ requestType: VisitRequestType.Radiology, name })),
      ],
      followUp: this.consultation()?.value() ?? null,
    });
  }

  private toText(): string {
    const { notes, prescription, requests, followUp } = this.toVisit();
    return JSON.stringify({ notes, prescription, requests, followUp });
  }

  private show(visit: Visit | null, branding: PrescriptionBranding): void {
    const namesOf = (type: VisitRequestType) =>
      (visit?.requests ?? []).filter(({ requestType }) => requestType === type).map(({ name }) => name);

    this.visit.set(visit);
    this.items.set(visit?.prescription?.items ?? []);
    this.photos.set(visit?.prescription?.photos ?? []);
    this.form.reset({
      notes: visit?.notes ?? '',
      labs: namesOf(VisitRequestType.Lab),
      radiology: namesOf(VisitRequestType.Radiology),
      brandingType: visit?.prescription?.brandingType ?? branding,
    });
    this.state.set('ready');
    // After the cards inside the page have the new values too
    setTimeout(() => (this.savedText = this.toText()));
  }

  private load(appointmentId: number) {
    this.state.set('loading');
    return this.appointmentService.getById(appointmentId).pipe(
      switchMap((appointment) => {
        if (appointment.status !== AppointmentStatus.WithDoctor && appointment.status !== AppointmentStatus.Completed) {
          this.state.set('notStarted');
          return EMPTY;
        }
        return forkJoin({
          appointment: of(appointment),
          patient: this.patientService.getById(appointment.fkPatientId),
          visits: this.visitService.getByPatient(appointment.fkPatientId),
          // The page works without the setting
          branding: this.settings.getPrescription().pipe(
            map(({ brandingType }) => brandingType),
            catchError(() => of(PrescriptionBranding.Doctor))
          ),
        });
      }),
      catchError((error) => {
        this.state.set(error.status === 404 ? 'missing' : 'failed');
        return EMPTY;
      })
    );
  }
}
