import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { Branch } from '@/models/clinic/branch';
import { Visit } from '@/models/clinic/visit';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { BranchService } from '@/services/clinic/branch.service';
import { DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { FreeSlotsService } from '@/services/clinic/free-slots.service';
import { DayPickerComponent } from '@/shared/day-picker/day-picker.component';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { SlotPickerComponent } from '@/shared/slot-picker/slot-picker.component';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';
import { getApiErrorKey } from '@/utils/api-response';
import { addDays, clinicToday } from '@/utils/clinic-day';

const DAYS_SHOWN = 7;

@Component({
  selector: 'app-visit-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, Select, Textarea, ToggleSwitch, LocaleDatePipe, LocaleTimePipe,
    DayPickerComponent, DialogLayoutComponent, FormFieldComponent, SegmentedComponent, SlotPickerComponent, StatusBadgeComponent,
  ],
  templateUrl: './visit-modal.component.html',
  styleUrl: './visit-modal.component.scss',
  providers: [FreeSlotsService],
})
export class VisitModalComponent extends BasePopupComponent<Visit> {
  declare model: Visit;
  declare form: FormGroup;

  private data = inject<{ model: Visit; branchId: number }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private settings = inject(DoctorSettingService);
  private branchService = inject(BranchService);
  protected readonly freeSlots = inject(FreeSlotsService);

  protected readonly saving = signal(false);
  protected readonly isEmpty = signal(false);
  protected readonly isTimeMissing = signal(false);
  protected readonly branches = signal<Branch[]>([]);
  protected days: string[] = [];
  // Once the patient has come for it, the consultation can't be moved or cancelled from here
  protected lockedFollowUp: Appointment | null = null;
  protected readonly brandings = [
    { label: 'SETTINGS.BRANDING_DOCTOR', value: PrescriptionBranding.Doctor },
    { label: 'SETTINGS.BRANDING_SHEFAA', value: PrescriptionBranding.Platform },
  ];

  override initPopup(): void {
    this.model = this.data.model;
    const { followUp } = this.model;
    if (followUp && followUp.status !== AppointmentStatus.Pending && followUp.status !== AppointmentStatus.Confirmed) this.lockedFollowUp = followUp;

    const today = clinicToday();
    this.days = Array.from({ length: DAYS_SHOWN }, (_, index) => addDays(today, index));
  }

  override buildForm(): void {
    this.form = this.fb.group({ ...this.model.buildForm(), ...this.buildFollowUp() });
    this.form.valueChanges.subscribe(() => {
      this.isEmpty.set(false);
      this.isTimeMissing.set(false);
    });
    if (!this.lockedFollowUp) this.watchFollowUp();

    // A new prescription starts with the choice in the settings, unless the doctor already picked one here
    if (this.model.prescription) return;
    const branding = this.form.get('brandingType')!;
    this.settings.getPrescription().subscribe({
      next: ({ brandingType }) => branding.pristine && branding.setValue(brandingType),
      error: () => {},
    });
  }

  private buildFollowUp(): object {
    const followUp = this.lockedFollowUp ? null : this.model.followUp;
    return {
      hasFollowUp: [!!followUp],
      followUp: this.fb.group({
        fkBranchId: [followUp?.fkBranchId ?? this.data.branchId],
        appointmentDate: [followUp?.appointmentDate.slice(0, 10) ?? null, [Validators.required]],
        timeSlot: [followUp?.timeSlot ?? null, [Validators.required]],
        visitType: [VisitType.FollowUp],
      }),
    };
  }

  // The day and the time count only while the switch is on
  private watchFollowUp(): void {
    const group = this.form.get('followUp') as FormGroup;
    const { value: isOn, valueChanges } = this.form.get('hasFollowUp')!;
    if (!isOn) group.disable();
    valueChanges.subscribe((on) => (on ? group.enable() : group.disable()));
    this.freeSlots.watch(group, this.model.followUp);

    // Without the list the consultation stays in the branch of the visit
    this.branchService.load().subscribe({
      next: (branches) => this.branches.set(branches.filter(({ id, isActive }) => isActive || id === group.getRawValue().fkBranchId)),
      error: () => {},
    });
  }

  override beforeSave(_: Visit, form: FormGroup): boolean {
    const { notes, prescription } = form.value;
    this.isEmpty.set(!notes.trim() && !prescription.trim());
    this.isTimeMissing.set(form.get('followUp')!.invalid);
    return form.valid && !this.isEmpty();
  }

  override prepareModel(model: Visit, form: FormGroup): Visit {
    this.saving.set(true);
    const { notes, prescription, brandingType, hasFollowUp, followUp } = form.value;
    return Object.assign(model.clone<Visit>(), {
      notes,
      prescription: prescription.trim() ? { content: prescription, brandingType } : null,
      followUp: this.lockedFollowUp ?? (hasFollowUp ? followUp : null),
    });
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
    // Someone may have taken the time while the form was open
    this.freeSlots.reload();
  }

  override afterSave(): void {
    this.toastr.show('success', 'COMMON.SAVED_SUCCESSFULLY');
  }
}
