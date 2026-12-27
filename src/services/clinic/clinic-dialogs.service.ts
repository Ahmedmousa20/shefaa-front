import { ComponentType } from '@angular/cdk/portal';
import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { Appointment } from '@/models/clinic/appointment';
import { Patient } from '@/models/clinic/patient';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { SharedService } from '@/services/shared.service';
import { LanguageService } from '@/services/shared/language.service';

// The forms that open from more than one screen. Each one is loaded on first use.
@Injectable({ providedIn: 'root' })
export class ClinicDialogsService {
  private dialog = inject(MatDialog);
  private language = inject(LanguageService);
  private planUsage = inject(PlanUsageService);
  private sharedService = inject(SharedService);

  newBooking(): Promise<void> {
    return this.openBooking(new Appointment(), ViewModeEnum.CREATE);
  }

  editBooking(appointment: Appointment): Promise<void> {
    return this.openBooking(Object.assign(new Appointment(), appointment), ViewModeEnum.EDIT);
  }

  private async openBooking(model: Appointment, viewMode: ViewModeEnum): Promise<void> {
    const { AppointmentModalComponent } = await import(
      '@/views/dashboard/appointments/appointment-modal/appointment-modal.component'
    );
    await this.open(AppointmentModalComponent, model, viewMode, '768px');
  }

  async newPatient(): Promise<void> {
    const { PatientModalComponent } = await import('@/views/dashboard/patients/patient-modal/patient-modal.component');
    await this.open(PatientModalComponent, new Patient(), ViewModeEnum.CREATE, '560px');
  }

  private async open(
    component: ComponentType<unknown>,
    model: Appointment | Patient,
    viewMode: ViewModeEnum,
    maxWidth: string
  ): Promise<void> {
    const result = await firstValueFrom(
      this.dialog
        .open(component, {
          data: { model, viewMode },
          width: '100%',
          maxWidth: `min(${maxWidth}, calc(100vw - 24px))`,
          disableClose: true,
          direction: this.language.getDirection(),
          ariaLabelledBy: 'editor-dialog-title',
        })
        .afterClosed()
    );
    if (result !== DIALOG_ENUM.OK) return;
    this.sharedService.clinicDataSaved$.next();
    this.planUsage.refresh();
  }
}
