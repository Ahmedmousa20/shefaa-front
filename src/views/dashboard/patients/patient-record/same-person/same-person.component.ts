import { Component, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Checkbox } from 'primeng/checkbox';
import { catchError, of, switchMap } from 'rxjs';
import { Gender } from '@/enums/gender.enum';
import { SharedPerson } from '@/models/clinic/patient-record';
import { AgePipe } from '@/pipes/age.pipe';
import { PatientRecordService } from '@/services/clinic/patient-record.service';
import { SharedService } from '@/services/shared.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { getApiErrorKey } from '@/utils/api-response';

// A family can share one mobile, so the doctor says who is the same person before other doctors' records show
@Component({
  selector: 'app-same-person',
  imports: [FormsModule, TranslatePipe, Checkbox, AgePipe],
  templateUrl: './same-person.component.html',
})
export class SamePersonComponent {
  readonly patientId = input.required<number>();

  private service = inject(PatientRecordService);
  private sharedService = inject(SharedService);
  private toast = inject(ToastService);

  protected readonly people = signal<SharedPerson[]>([]);
  // The ids that are ticked
  protected readonly chosen = signal<number[]>([]);
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly gender = Gender;

  constructor() {
    toObservable(this.patientId)
      .pipe(
        // The record works without them
        switchMap((id) => this.service.getPeople(id).pipe(catchError(() => of([])))),
        takeUntilDestroyed()
      )
      .subscribe((people) => {
        const confirmed = people.filter(({ isConfirmed }) => isConfirmed).map(({ patientId }) => patientId);
        this.people.set(people);
        this.chosen.set(confirmed);
        this.editing.set(!confirmed.length);
      });
  }

  protected save(): void {
    this.saving.set(true);
    this.service.confirmPeople(this.patientId(), this.chosen()).subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(!this.chosen().length);
        this.sharedService.clinicDataSaved$.next();
      },
      error: (error) => {
        this.saving.set(false);
        this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
      },
    });
  }
}
