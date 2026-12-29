import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Select } from 'primeng/select';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { Branch } from '@/models/clinic/branch';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { BranchService } from '@/services/clinic/branch.service';
import { FreeSlotsService } from '@/services/clinic/free-slots.service';
import { DayPickerComponent } from '@/shared/day-picker/day-picker.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SlotPickerComponent } from '@/shared/slot-picker/slot-picker.component';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';
import { addDays, clinicToday } from '@/utils/clinic-day';

const DAYS_SHOWN = 7;

// The day and the time for the patient to come back
@Component({
  selector: 'app-consultation-card',
  imports: [
    ReactiveFormsModule, TranslatePipe, Select, ToggleSwitch, LocaleDatePipe, LocaleTimePipe,
    DayPickerComponent, FormFieldComponent, SlotPickerComponent, StatusBadgeComponent,
  ],
  templateUrl: './consultation-card.component.html',
  styleUrl: './consultation-card.component.scss',
  providers: [FreeSlotsService],
})
export class ConsultationCardComponent implements OnInit {
  // The one that is already booked
  readonly followUp = input<Appointment | null>(null);
  // Where a new one starts: the branch of the visit
  readonly branchId = input.required<number>();

  private fb = inject(FormBuilder);
  private branchService = inject(BranchService);
  protected readonly freeSlots = inject(FreeSlotsService);

  protected form!: FormGroup;
  protected readonly branches = signal<Branch[]>([]);
  protected readonly isTimeMissing = signal(false);
  protected readonly days = Array.from({ length: DAYS_SHOWN }, (_, index) => addDays(clinicToday(), index));
  // Once the patient has come for it, it can't be moved or cancelled from here
  protected isLocked = false;

  ngOnInit(): void {
    const status = this.followUp()?.status;
    this.isLocked = status !== undefined && status !== AppointmentStatus.Pending && status !== AppointmentStatus.Confirmed;

    const booked = this.isLocked ? null : this.followUp();
    this.form = this.fb.group({
      hasFollowUp: [!!booked],
      followUp: this.fb.group({
        fkBranchId: [booked?.fkBranchId ?? this.branchId()],
        appointmentDate: [booked?.appointmentDate.slice(0, 10) ?? null, [Validators.required]],
        timeSlot: [booked?.timeSlot ?? null, [Validators.required]],
        visitType: [VisitType.FollowUp],
      }),
    });
    this.form.valueChanges.subscribe(() => this.isTimeMissing.set(false));
    if (!this.isLocked) this.watch();
  }

  // What to save with the visit
  value(): Partial<Appointment> | null {
    if (this.isLocked) return this.followUp();
    const { hasFollowUp, followUp } = this.form.value;
    return hasFollowUp ? followUp : null;
  }

  validate(): boolean {
    this.isTimeMissing.set(this.form.get('followUp')!.invalid);
    return !this.isTimeMissing();
  }

  // Someone may have taken the time while the page was open
  reloadSlots(): void {
    this.freeSlots.reload();
  }

  // The day and the time count only while the switch is on
  private watch(): void {
    const group = this.form.get('followUp') as FormGroup;
    const { value: isOn, valueChanges } = this.form.get('hasFollowUp')!;
    if (!isOn) group.disable();
    valueChanges.subscribe((on) => (on ? group.enable() : group.disable()));
    this.freeSlots.watch(group, this.followUp());

    // Without the list the consultation stays in the branch of the visit
    this.branchService.load().subscribe({
      next: (branches) => this.branches.set(branches.filter(({ id, isActive }) => isActive || id === group.getRawValue().fkBranchId)),
      error: () => {},
    });
  }
}
