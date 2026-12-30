import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Skeleton } from 'primeng/skeleton';
import { catchError, EMPTY, finalize, merge, Observable, Subject, switchMap, tap } from 'rxjs';
import { TodayQueue } from '@/models/clinic/queue';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { SharedService } from '@/services/shared.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { poll } from '@/utils/poll';
import { QueueCardComponent } from './queue-card/queue-card.component';

const REFRESH_MS = 30_000;

@Component({
  selector: 'app-queue',
  imports: [RouterLink, TranslatePipe, LocaleNumberPipe, Skeleton, EmptyStateComponent, PageHeaderComponent, QueueCardComponent],
  templateUrl: './queue.component.html',
  styleUrl: './queue.component.scss',
})
export class QueueComponent {
  private appointmentService = inject(AppointmentService);
  private refresh$ = new Subject<void>();
  protected readonly dialogs = inject(ClinicDialogsService);

  protected readonly queue = signal<TodayQueue | null>(null);
  protected readonly failed = signal(false);
  protected readonly refreshing = signal(false);

  protected readonly patientInExam = computed(() => this.queue()?.withDoctor[0]?.patientName);

  protected readonly stats = computed(() => {
    const queue = this.queue();
    return [
      { label: 'QUEUE.WITH_DOCTOR', icon: 'pi-user', tone: 'ink', count: queue?.withDoctor.length ?? 0 },
      { label: 'QUEUE.WAITING', icon: 'pi-users', tone: 'info', count: queue?.waiting.length ?? 0 },
      { label: 'QUEUE.EXPECTED', icon: 'pi-clock', tone: 'brand', count: queue?.expected.length ?? 0 },
      { label: 'QUEUE.COMPLETED', icon: 'pi-check-circle', tone: 'success', count: queue?.completed.length ?? 0 },
    ];
  });

  protected readonly columns = computed(() => {
    const queue = this.queue();
    return [
      { title: 'QUEUE.WITH_DOCTOR_AND_WAITING', list: [...(queue?.withDoctor ?? []), ...(queue?.waiting ?? [])], isDone: false },
      { title: 'QUEUE.EXPECTED', list: queue?.expected ?? [], isDone: false },
      { title: 'QUEUE.COMPLETED', list: queue?.completed ?? [], isDone: true },
    ];
  });

  constructor() {
    // Asking again starts the 30 seconds over
    merge(this.refresh$, inject(SharedService).clinicDataSaved$)
      .pipe(switchMap(() => poll(() => this.load(), REFRESH_MS)), takeUntilDestroyed())
      .subscribe();
    this.refresh();
  }

  protected refresh(): void {
    this.refresh$.next();
  }

  private load(): Observable<TodayQueue> {
    this.refreshing.set(true);
    return this.appointmentService.getTodayQueue().pipe(
      tap((queue) => {
        this.queue.set(queue);
        this.failed.set(false);
      }),
      catchError(() => {
        this.failed.set(true);
        return EMPTY;
      }),
      finalize(() => this.refreshing.set(false))
    );
  }
}
