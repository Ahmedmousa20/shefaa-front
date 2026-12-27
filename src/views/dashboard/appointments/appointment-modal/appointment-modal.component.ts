import { Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { catchError, filter, map, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { BookingSource } from '@/enums/booking-source.enum';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { PaymentStatus } from '@/enums/payment-status.enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { Branch } from '@/models/clinic/branch';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { BranchService } from '@/services/clinic/branch.service';
import { DayPickerComponent } from '@/shared/day-picker/day-picker.component';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { SlotPickerComponent } from '@/shared/slot-picker/slot-picker.component';
import { getApiErrorKey } from '@/utils/api-response';
import { addDays, clinicToday } from '@/utils/clinic-day';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

const DAYS_SHOWN = 7;

@Component({
  selector: 'app-appointment-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, Select, Textarea, ToggleSwitch,
    DayPickerComponent, DialogLayoutComponent, FormFieldComponent, SegmentedComponent, SlotPickerComponent,
  ],
  templateUrl: './appointment-modal.component.html',
  styleUrl: './appointment-modal.component.scss',
})
export class AppointmentModalComponent extends BasePopupComponent<Appointment> {
  declare model: Appointment;
  declare form: FormGroup;

  private data = inject<{ model: Appointment; viewMode: ViewModeEnum }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private appointmentService = inject(AppointmentService);
  private branchService = inject(BranchService);
  private settingService = inject(DoctorSettingService);
  private destroyRef = inject(DestroyRef);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private reloadSlots$ = new Subject<void>();

  protected isCreateMode = true;
  protected days: string[] = [];
  protected readonly branches = signal<Branch[]>([]);
  protected readonly branchesFailed = signal(false);
  protected readonly slots = signal<string[]>([]);
  protected readonly slotsLoading = signal(false);
  protected readonly slotsFailed = signal(false);
  protected readonly isTimeOptional = signal(false);
  protected readonly saving = signal(false);

  protected readonly paymentStatus = PaymentStatus;
  protected readonly visitTypes = [
    { label: 'BOOKING.CONSULTATION', value: VisitType.Consultation },
    { label: 'BOOKING.FOLLOWUP', value: VisitType.FollowUp },
  ];
  protected readonly bookingSources = [
    { label: 'BOOKING.WALKIN', value: BookingSource.WalkIn },
    { label: 'BOOKING.PHONE', value: BookingSource.Phone },
  ];
  protected readonly paymentMethods = signal([
    { label: 'BOOKING.CASH', value: PaymentMethod.Cash },
    { label: 'BOOKING.ELECTRONIC', value: PaymentMethod.Electronic },
  ]);

  override initPopup(): void {
    this.model = this.data.model;
    this.isCreateMode = this.data.viewMode === ViewModeEnum.CREATE;

    const today = clinicToday();
    this.days = Array.from({ length: DAYS_SHOWN }, (_, index) => addDays(today, index));
    const own = this.model.appointmentDate?.slice(0, 10);
    if (own && !this.days.includes(own)) this.days = [...this.days, own].sort();
  }

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
    // The patient's own details are edited in the patient's file
    if (!this.isCreateMode) {
      this.form.get('patientName')!.disable();
      this.form.get('patientMobile')!.disable();
    }
    this.watchTimeRule();
    this.watchSlots();
    this.loadBranches();
    this.loadPaymentMethods();
  }

  // Both stay on offer when this fails, and the API has the last word
  private loadPaymentMethods(): void {
    this.settingService.getPaymentMethods().subscribe({
      next: ({ acceptCash, acceptElectronic }) => {
        const control = this.form.get('paymentMethod')!;
        const accepted = { [PaymentMethod.Cash]: acceptCash, [PaymentMethod.Electronic]: acceptElectronic };
        // A saved appointment keeps a method that was turned off later
        const own = this.isCreateMode ? null : control.value;
        this.paymentMethods.update((methods) => methods.filter(({ value }) => accepted[value] || value === own));
        if (!this.paymentMethods().some(({ value }) => value === control.value)) control.setValue(this.paymentMethods()[0].value);
      },
      error: () => {},
    });
  }

  protected loadBranches(): void {
    this.branchesFailed.set(false);
    this.branchService.load().subscribe({
      next: (branches) => {
        this.branches.set(branches.filter((branch) => branch.isActive || branch.id === this.model.fkBranchId));
        const branchControl = this.form.get('fkBranchId')!;
        if (!branchControl.value && this.branches().length) branchControl.setValue(this.branches()[0].id);
      },
      error: () => this.branchesFailed.set(true),
    });
  }

  override beforeSave(_: Appointment, form: FormGroup): boolean {
    if (form.invalid) setTimeout(() => focusFirstInvalid(this.host.nativeElement));
    return form.valid;
  }

  override prepareModel(model: Appointment, form: FormGroup): Appointment {
    this.saving.set(true);
    return Object.assign(model.clone<Appointment>(), form.value);
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
    // Someone may have taken the time while the form was open
    this.reloadSlots$.next();
  }

  override afterSave(): void {
    this.toastr.show('success', this.isCreateMode ? 'BOOKING.SAVED' : 'COMMON.SAVED_SUCCESSFULLY');
  }

  // A walk-in can join today's queue without a time
  private watchTimeRule(): void {
    merge(this.form.get('bookingSource')!.valueChanges, this.form.get('appointmentDate')!.valueChanges)
      .pipe(startWith(null), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const { bookingSource, appointmentDate } = this.form.getRawValue();
        this.isTimeOptional.set(bookingSource === BookingSource.WalkIn && appointmentDate === clinicToday());
        this.form.get('timeSlot')!.updateValueAndValidity();
      });
  }

  private watchSlots(): void {
    const { fkBranchId, appointmentDate, visitType } = this.form.controls;
    merge(fkBranchId.valueChanges, appointmentDate.valueChanges, visitType.valueChanges, this.reloadSlots$)
      .pipe(
        startWith(null),
        map(() => this.form.getRawValue()),
        filter((value) => !!value.fkBranchId),
        tap(() => {
          this.slotsLoading.set(true);
          this.slotsFailed.set(false);
        }),
        switchMap((value) =>
          this.appointmentService.getAvailableSlots(value.fkBranchId, value.appointmentDate, value.visitType).pipe(
            map((slots) => this.withOwnSlot(slots, value.fkBranchId, value.appointmentDate)),
            catchError(() => {
              this.slotsFailed.set(true);
              return of<string[]>([]);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((slots) => {
        this.slots.set(slots);
        this.slotsLoading.set(false);
        const timeSlot = this.form.get('timeSlot')!;
        if (timeSlot.value && !slots.includes(timeSlot.value)) timeSlot.setValue(null);
      });
  }

  // The time an appointment already holds isn't free for others, but it can keep it
  private withOwnSlot(slots: string[], branchId: number, day: string): string[] {
    const { reservesSlot, timeSlot, fkBranchId, appointmentDate } = this.model;
    const isOwnDay = !this.isCreateMode && branchId === fkBranchId && day === appointmentDate.slice(0, 10);
    return isOwnDay && reservesSlot && !slots.includes(timeSlot!) ? [...slots, timeSlot!].sort() : slots;
  }
}
