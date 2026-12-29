import { ComponentType } from '@angular/cdk/portal';
import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { Assistant } from '@/models/clinic/assistant/assistant';
import { AutomationRule } from '@/models/clinic/automation-rule';
import { Branch } from '@/models/clinic/branch';
import { Appointment } from '@/models/clinic/appointment';
import { Patient } from '@/models/clinic/patient';
import { Visit } from '@/models/clinic/visit';
import { WhatsAppAccount } from '@/models/clinic/whatsapp/whatsapp-account';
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

  // For a known patient the form starts with their name and mobile
  newBooking(patient?: Patient): Promise<void> {
    const model = Object.assign(new Appointment(), patient && { patientName: patient.name, patientMobile: patient.mobile });
    return this.openBooking(model, ViewModeEnum.CREATE);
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

  newPatient(): Promise<void> {
    return this.openPatient(new Patient(), ViewModeEnum.CREATE);
  }

  editPatient(patient: Patient): Promise<void> {
    return this.openPatient(patient.clone<Patient>(), ViewModeEnum.EDIT);
  }

  private async openPatient(model: Patient, viewMode: ViewModeEnum): Promise<void> {
    const { PatientModalComponent } = await import('@/views/dashboard/patients/patient-modal/patient-modal.component');
    await this.open(PatientModalComponent, model, viewMode, '560px');
  }

  async editBranch(branch = new Branch()): Promise<void> {
    const { BranchModalComponent } = await import('@/views/dashboard/branches/branch-modal/branch-modal.component');
    await this.open(BranchModalComponent, branch, branch.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE, '640px');
  }

  async editAssistant(assistant = new Assistant()): Promise<void> {
    const { AssistantModalComponent } = await import('@/views/dashboard/team/assistant-modal/assistant-modal.component');
    await this.open(AssistantModalComponent, assistant, assistant.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE, '560px');
  }

  async editAutomationRule(rule = new AutomationRule()): Promise<void> {
    const { AutomationRuleModalComponent } = await import(
      '@/views/dashboard/automation/automation-rule-modal/automation-rule-modal.component'
    );
    await this.open(AutomationRuleModalComponent, rule, rule.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE, '720px');
  }

  async linkWhatsAppNumber(account: WhatsAppAccount): Promise<void> {
    const { LinkNumberModalComponent } = await import('@/views/dashboard/whatsapp/link-number-modal/link-number-modal.component');
    await this.open(LinkNumberModalComponent, account, ViewModeEnum.CREATE, '560px');
  }

  // The notes, the prescription and the consultation after an appointment, for the doctor only.
  // A new consultation starts in the branch of the visit.
  async writeVisit(visit: Visit, branchId: number): Promise<void> {
    const { VisitModalComponent } = await import('@/views/dashboard/patients/visit-modal/visit-modal.component');
    await this.open(VisitModalComponent, visit, visit.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE, '768px', { branchId });
  }

  private async open(
    component: ComponentType<unknown>,
    model: Appointment | Patient | Visit | Branch | Assistant | AutomationRule | WhatsAppAccount,
    viewMode: ViewModeEnum,
    maxWidth: string,
    extra: object = {}
  ): Promise<void> {
    const result = await firstValueFrom(
      this.dialog
        .open(component, {
          data: { model, viewMode, ...extra },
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
