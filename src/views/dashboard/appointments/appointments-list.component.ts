import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PaginatorModule } from 'primeng/paginator';
import { catchError, filter, of, startWith, Subject, switchMap, takeUntil } from 'rxjs';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { PaymentStatus } from '@/enums/payment-status.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { AppointmentFilter, AppointmentScope } from '@/models/clinic/filters/appointment-filter';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { SharedService } from '@/services/shared.service';
import { DayStepperComponent } from '@/shared/day-stepper/day-stepper.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { SearchBoxComponent } from '@/shared/search-box/search-box.component';
import { SegmentedComponent, SegmentedOption } from '@/shared/segmented/segmented.component';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';
import { clinicToday } from '@/utils/clinic-day';
import { poll } from '@/utils/poll';
import { AppointmentActionsComponent } from './appointment-actions/appointment-actions.component';
import { ChoosePatientComponent } from './choose-patient/choose-patient.component';
import { AppointmentModalComponent } from './appointment-modal/appointment-modal.component';

const EXAM_REFRESH_MS = 30_000;

type StatusTab = 'all' | 'pending' | 'active' | 'completed' | 'closed';

const { Pending, Confirmed, CheckedIn, WithDoctor, Completed, Cancelled, NoShow } = AppointmentStatus;

const TAB_STATUSES: Record<StatusTab, AppointmentStatus[]> = {
  all: [],
  pending: [Pending],
  active: [Confirmed, CheckedIn, WithDoctor],
  completed: [Completed],
  closed: [Cancelled, NoShow],
};

@Component({
  selector: 'app-appointments-list',
  imports: [
    TranslatePipe, PaginatorModule, LocaleDatePipe, LocaleNumberPipe, LocaleTimePipe, AppointmentActionsComponent, ChoosePatientComponent,
    DayStepperComponent, EmptyStateComponent, PageHeaderComponent, SearchBoxComponent, SegmentedComponent, StatusBadgeComponent,
  ],
  templateUrl: './appointments-list.component.html',
  styleUrl: './appointments-list.component.scss',
})
export class AppointmentsListComponent extends BaseListComponent<
  Appointment, AppointmentModalComponent, AppointmentService, AppointmentFilter
> {
  override service = inject(AppointmentService);
  protected dialogs = inject(ClinicDialogsService);
  private router = inject(Router);
  private sharedService = inject(SharedService);

  protected readonly scope = signal<AppointmentScope>('day');
  protected readonly day = signal(clinicToday());
  protected readonly tab = signal<StatusTab>('all');
  protected readonly text = signal('');

  private examRefresh$ = new Subject<void>();
  // Asked for on its own, because that patient may not be on the page or the day that is shown
  protected readonly patientInExam = signal<string | undefined>(undefined);

  override filterModel = AppointmentFilter.of('day');
  protected override appliedFilter?: AppointmentFilter = this.filterModel;

  protected readonly visitType = VisitType;
  protected readonly paymentStatus = PaymentStatus;
  protected readonly scopes: SegmentedOption<AppointmentScope>[] = [
    { label: 'APPOINTMENTS.SPECIFIC_DAY', value: 'day' },
    { label: 'APPOINTMENTS.UPCOMING', value: 'upcoming' },
    { label: 'APPOINTMENTS.PREVIOUS', value: 'previous' },
  ];
  protected readonly tabs: SegmentedOption<StatusTab>[] = [
    { label: 'COMMON.ALL', value: 'all' },
    { label: 'APPOINTMENTS.PENDING_CONFIRMATION', value: 'pending' },
    { label: 'APPOINTMENTS.ACTIVE_TAB', value: 'active' },
    { label: 'APPOINTMENTS.COMPLETED_TAB', value: 'completed' },
    { label: 'APPOINTMENTS.CANCELLED_TAB', value: 'closed' },
  ];

  override initListComponent(): void {
    this.sharedService.clinicDataSaved$.pipe(takeUntil(this.destroy$)).subscribe(() => this.reloadList());

    this.examRefresh$
      .pipe(startWith(undefined), switchMap(() => poll(() => this.loadPatientInExam(), EXAM_REFRESH_MS)), takeUntil(this.destroy$))
      .subscribe((screen) => this.patientInExam.set(screen?.currentPatientName));

    // A link with ?new=1 opens the booking form
    this.activatedRoute.queryParamMap
      .pipe(filter((params) => params.has('new')), takeUntil(this.destroy$))
      .subscribe(() => {
        this.router.navigate([], { queryParams: { new: null }, queryParamsHandling: 'merge', replaceUrl: true });
        this.dialogs.newBooking();
      });
  }

  override reloadList(): void {
    super.reloadList();
    this.examRefresh$.next();
  }

  private loadPatientInExam() {
    // Without an answer the button stays on, and the server decides
    return this.service.getWaitingScreen().pipe(catchError(() => of(undefined)));
  }

  override openDialog(model: Appointment): void {
    this.dialogs.editBooking(model);
  }

  protected applyFilters(): void {
    this.filterModel = Object.assign(AppointmentFilter.of(this.scope(), this.day()), {
      statuses: TAB_STATUSES[this.tab()],
      search: this.text(),
    });
    this.search();
  }
}
