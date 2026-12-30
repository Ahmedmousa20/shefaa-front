import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, filter, forkJoin, map, merge, of, Subject, switchMap } from 'rxjs';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { Gender } from '@/enums/gender.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { Patient } from '@/models/clinic/patient';
import { isPrintable } from '@/models/clinic/prescription';
import { Visit } from '@/models/clinic/visit';
import { PaginationParams } from '@/models/shared/pagination-params';
import { AgePipe } from '@/pipes/age.pipe';
import { InitialsPipe } from '@/pipes/initials.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { PatientService } from '@/services/clinic/patient.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { VisitService } from '@/services/clinic/visit.service';
import { SharedService } from '@/services/shared.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PatientDocumentsComponent } from '@/shared/documents/patient-documents/patient-documents.component';
import { PrescriptionViewComponent } from '@/shared/prescription-view/prescription-view.component';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';

const PAGE_SIZE = 20;

// One patient: their details beside every booking, with the notes and the prescription of each visit.
// Assistants see the bookings only; the API refuses them the visits.
@Component({
  selector: 'app-patient-file',
  imports: [
    RouterLink, TranslatePipe, AgePipe, InitialsPipe, LocaleDatePipe, LocaleNumberPipe, LocaleTimePipe,
    EmptyStateComponent, ListSkeletonComponent, PatientDocumentsComponent, PrescriptionViewComponent, StatusBadgeComponent,
  ],
  templateUrl: './patient-file.component.html',
  styleUrl: './patient-file.component.scss',
})
export class PatientFileComponent {
  private appointmentService = inject(AppointmentService);
  private patientService = inject(PatientService);
  private visitService = inject(VisitService);
  protected readonly dialogs = inject(ClinicDialogsService);
  protected readonly isDoctor = inject(AuthService).isDoctor();
  protected readonly accountsLocked = inject(PlanUsageService).isTrial;

  protected readonly patient = signal<Patient | null>(null);
  protected readonly appointments = signal<Appointment[]>([]);
  protected readonly totalAppointments = signal(0);
  protected readonly state = signal<'loading' | 'ready' | 'missing' | 'failed'>('loading');
  protected readonly loadingMore = signal(false);
  private readonly visits = signal<Visit[]>([]);
  private readonly visitByAppointment = computed(() => new Map(this.visits().map((visit) => [visit.fkAppointmentId, visit])));

  protected readonly gender = Gender;
  protected readonly isPrintable = isPrintable;
  protected readonly requestType = VisitRequestType;
  protected readonly visitType = VisitType;
  protected readonly retry$ = new Subject<void>();

  constructor() {
    const route = inject(ActivatedRoute);
    const opened$ = route.paramMap.pipe(map(() => this.state.set('loading')));
    merge(opened$, inject(SharedService).clinicDataSaved$, this.retry$)
      .pipe(
        switchMap(() => this.load(Number(route.snapshot.paramMap.get('id')))),
        takeUntilDestroyed()
      )
      .subscribe(({ patient, bookings, visits }) => {
        this.patient.set(patient);
        this.appointments.set(bookings.list);
        this.totalAppointments.set(bookings.paginationInfo.totalItems ?? 0);
        this.visits.set(visits);
        this.state.set('ready');
      });
  }

  protected visitOf(appointment: Appointment): Visit | undefined {
    return this.visitByAppointment().get(appointment.id);
  }

  protected canWrite({ status }: Appointment): boolean {
    return this.isDoctor && (status === AppointmentStatus.WithDoctor || status === AppointmentStatus.Completed);
  }

  protected loadMore(): void {
    const id = this.patient()!.id;
    this.loadingMore.set(true);
    this.loadBookings(id, this.appointments().length / PAGE_SIZE + 1)
      .pipe(filter(() => this.patient()?.id === id))
      .subscribe({
        next: (bookings) => {
          this.appointments.update((list) => [...list, ...bookings.list]);
          this.loadingMore.set(false);
        },
        error: () => this.loadingMore.set(false),
      });
  }

  private load(id: number) {
    return forkJoin({
      patient: this.patientService.getById(id),
      bookings: this.loadBookings(id, 1),
      visits: this.isDoctor ? this.visitService.getByPatient(id) : of<Visit[]>([]),
    }).pipe(
      catchError((error) => {
        this.state.set(error.status === 404 ? 'missing' : 'failed');
        return EMPTY;
      })
    );
  }

  private loadBookings(patientId: number, pageNumber: number) {
    const page = Object.assign(new PaginationParams(), { pageNumber, pageSize: PAGE_SIZE });
    return this.appointmentService.loadPaginated(page, { patientId } as never);
  }
}
