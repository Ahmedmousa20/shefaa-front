import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';
import { catchError, filter, map, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { Appointment } from '@/models/clinic/appointment';
import { AppointmentService } from '@/services/clinic/appointment.service';

// The free times for the branch, day and visit type chosen in a form.
// Each form that picks a time provides its own.
@Injectable()
export class FreeSlotsService {
  private appointmentService = inject(AppointmentService);
  private destroyRef = inject(DestroyRef);
  private reload$ = new Subject<void>();

  readonly slots = signal<string[]>([]);
  readonly loading = signal(false);
  readonly failed = signal(false);

  // The form has fkBranchId, appointmentDate, visitType and timeSlot. Saved is the appointment being edited.
  watch(form: FormGroup, saved?: Appointment | null): void {
    const { fkBranchId, appointmentDate, visitType, timeSlot } = form.controls;
    merge(fkBranchId.valueChanges, appointmentDate.valueChanges, visitType.valueChanges, this.reload$)
      .pipe(
        startWith(null),
        map(() => form.getRawValue()),
        filter((value) => form.enabled && !!value.fkBranchId && !!value.appointmentDate),
        tap(() => {
          this.loading.set(true);
          this.failed.set(false);
        }),
        switchMap((value) =>
          this.appointmentService.getAvailableSlots(value.fkBranchId, value.appointmentDate, value.visitType).pipe(
            map((slots) => this.withOwnSlot(slots, value.fkBranchId, value.appointmentDate, saved)),
            catchError(() => {
              this.failed.set(true);
              return of<string[]>([]);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((slots) => {
        this.slots.set(slots);
        this.loading.set(false);
        // When the times can't be loaded, the chosen one stays and the API checks it
        if (timeSlot.value && !this.failed() && !slots.includes(timeSlot.value)) timeSlot.setValue(null);
      });
  }

  reload(): void {
    this.reload$.next();
  }

  // The time an appointment already holds isn't free for others, but it can keep it
  private withOwnSlot(slots: string[], branchId: number, day: string, saved?: Appointment | null): string[] {
    const isOwnDay = !!saved && branchId === saved.fkBranchId && day === saved.appointmentDate.slice(0, 10);
    return isOwnDay && saved.timeSlot && !slots.includes(saved.timeSlot) ? [...slots, saved.timeSlot].sort() : slots;
  }
}
