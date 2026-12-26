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

  async newBooking(): Promise<void> {
    const { AppointmentModalComponent } = await import(
      '@/views/dashboard/appointments/appointment-modal/appointment-modal.component'
    );
    await this.create(AppointmentModalComponent, new Appointment(), '768px');
  }

  async newPatient(): Promise<void> {
    const { PatientModalComponent } = await import('@/views/dashboard/patients/patient-modal/patient-modal.component');
    await this.create(PatientModalComponent, new Patient(), '560px');
  }

  private async create(component: ComponentType<unknown>, model: Appointment | Patient, maxWidth: string): Promise<void> {
    const result = await firstValueFrom(
      this.dialog
        .open(component, {
          data: { model, viewMode: ViewModeEnum.CREATE },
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
