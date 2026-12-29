import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, interval, map, startWith } from 'rxjs';
import { WaitingScreen } from '@/models/clinic/queue';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { poll } from '@/utils/poll';

const REFRESH_MS = 30_000;

@Component({
  selector: 'app-waiting-screen',
  imports: [RouterLink, TranslatePipe, LocaleDatePipe, LocaleNumberPipe],
  templateUrl: './waiting-screen.component.html',
  styleUrl: './waiting-screen.component.scss',
})
export class WaitingScreenComponent {
  private appointmentService = inject(AppointmentService);

  protected readonly user = toSignal(inject(AuthService).user$);
  protected readonly now = toSignal(interval(1000).pipe(startWith(0), map(() => new Date())));
  protected readonly screen = signal<WaitingScreen | null>(null);
  protected readonly failed = signal(false);

  constructor() {
    poll(
      () =>
        this.appointmentService.getWaitingScreen().pipe(
          catchError(() => {
            this.failed.set(true);
            return EMPTY;
          })
        ),
      REFRESH_MS
    )
      .pipe(takeUntilDestroyed())
      .subscribe((screen) => {
        this.screen.set(screen);
        this.failed.set(false);
      });
  }
}
