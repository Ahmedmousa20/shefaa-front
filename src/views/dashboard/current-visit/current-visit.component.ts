import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, filter, Observable, Subject, switchMap, tap } from 'rxjs';
import { askBeforeLeaving, HasUnsavedChanges } from '@/guards/unsaved-changes-guard';
import { Appointment } from '@/models/clinic/appointment';
import { TodayQueue } from '@/models/clinic/queue';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { getApiErrorKey, getPatientInExam } from '@/utils/api-response';
import { poll } from '@/utils/poll';
import { VisitComponent } from '../visit/visit.component';

// Short, because the doctor may be waiting here for the next patient to come in
const REFRESH_MS = 10_000;

// Opens the visit of the patient who is with the doctor now.
// When another patient goes in, the page only says so: the doctor may still be writing for this one.
@Component({
  selector: 'app-current-visit',
  imports: [RouterLink, TranslatePipe, EmptyStateComponent, ListSkeletonComponent, VisitComponent],
  templateUrl: './current-visit.component.html',
  styleUrl: './current-visit.component.scss',
})
export class CurrentVisitComponent implements HasUnsavedChanges {
  private appointmentService = inject(AppointmentService);
  private confirmation = inject(ConfirmationService);
  private toast = inject(ToastService);
  private readonly visitPage = viewChild(VisitComponent);
  private readonly refresh$ = new Subject<void>();

  protected readonly queue = signal<TodayQueue | null>(null);
  protected readonly failed = signal(false);
  protected readonly starting = signal(false);
  // The appointment that is on the page
  protected readonly opened = signal<Appointment | null>(null);

  protected readonly inside = computed(() => this.queue()?.withDoctor[0] ?? null);
  protected readonly next = computed(() => this.queue()?.waiting[0] ?? null);
  // The secretary can end the visit while the doctor is still writing it
  protected readonly hasEnded = computed(() => !!this.opened() && this.opened()!.id !== this.inside()?.id);

  constructor() {
    // Asking again starts the 10 seconds over
    this.refresh$
      .pipe(switchMap(() => poll(() => this.load(), REFRESH_MS)), takeUntilDestroyed())
      .subscribe();
    this.refresh();
  }

  hasUnsavedChanges(): boolean {
    return this.visitPage()?.hasUnsavedChanges() ?? false;
  }

  protected refresh(): void {
    this.refresh$.next();
  }

  protected start(appointment: Appointment): void {
    this.starting.set(true);
    this.appointmentService.changeStatus(appointment.id, 'start-exam').subscribe({
      next: () => this.refresh(),
      error: (error) => {
        const patientName = getPatientInExam(error);
        this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'), undefined, undefined, { patientName });
        this.refresh();
      },
    });
  }

  protected leaveEndedVisit(): void {
    if (this.hasUnsavedChanges()) {
      askBeforeLeaving(this.confirmation).pipe(filter((leave) => leave)).subscribe(() => this.showInside());
    } else {
      this.showInside();
    }
  }

  // Shows the patient who is inside, or who is next when nobody is
  protected showInside(): void {
    this.opened.set(this.inside());
    this.refresh();
  }

  protected finish(): void {
    this.opened.set(null);
    this.queue.set(null);
    this.refresh();
  }

  private load(): Observable<TodayQueue> {
    return this.appointmentService.getTodayQueue().pipe(
      tap((queue) => {
        this.queue.set(queue);
        this.failed.set(false);
        this.starting.set(false);
        if (!this.opened()) this.opened.set(this.inside());
      }),
      catchError(() => {
        this.failed.set(true);
        this.starting.set(false);
        return EMPTY;
      })
    );
  }
}
