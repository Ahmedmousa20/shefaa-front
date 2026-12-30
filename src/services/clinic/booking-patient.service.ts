import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { from, map, Observable, of, switchMap } from 'rxjs';
import { Appointment } from '@/models/clinic/appointment';
import { Patient } from '@/models/clinic/patient';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { PatientService } from '@/services/clinic/patient.service';
import { LanguageService } from '@/services/shared/language.service';

// One of the registered patients, or a new file with the same number
export type SameMobileAnswer = Patient | 'new';

// Asks the clinic "same patient or a new one?" when the mobile of a booking is registered under another name
@Injectable({ providedIn: 'root' })
export class BookingPatientService {
  private appointmentService = inject(AppointmentService);
  private patientService = inject(PatientService);
  private dialog = inject(MatDialog);
  private language = inject(LanguageService);

  // Undefined when the user goes back without an answer
  ask(name: string, patients: Patient[]): Observable<SameMobileAnswer | undefined> {
    return from(import('@/views/dashboard/appointments/same-mobile-dialog/same-mobile-dialog.component')).pipe(
      switchMap(({ SameMobileDialogComponent }) =>
        this.dialog
          .open(SameMobileDialogComponent, {
            data: { name, patients },
            width: '100%',
            maxWidth: 'min(480px, calc(100vw - 24px))',
            direction: this.language.getDirection(),
            ariaLabelledBy: 'same-mobile-title',
          })
          .afterClosed()
      )
    );
  }

  // For an online booking that waits for the answer. False when the user goes back without one.
  choosePatient({ id, patientName, patientMobile }: Appointment): Observable<boolean> {
    return this.patientService.getByMobile(patientMobile!).pipe(
      // The number may have been changed in the other file since
      switchMap((patients) => (patients.length ? this.ask(patientName!, patients) : of('new' as const))),
      switchMap((answer) => {
        if (!answer) return of(false);
        return this.appointmentService.choosePatient(id, answer === 'new' ? null : answer.id).pipe(map(() => true));
      })
    );
  }
}
