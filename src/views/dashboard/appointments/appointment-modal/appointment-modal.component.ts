import { Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { catchError, map, merge, Observable, of, startWith, switchMap } from 'rxjs';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { BookingSource } from '@/enums/booking-source.enum';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { PaymentStatus } from '@/enums/payment-status.enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { Branch } from '@/models/clinic/branch';
import { Patient } from '@/models/clinic/patient';
import { DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { BranchService } from '@/services/clinic/branch.service';
import { FreeSlotsService } from '@/services/clinic/free-slots.service';
import { PaymentAttachmentService } from '@/services/clinic/payment-attachment.service';
import { PatientService } from '@/services/clinic/patient.service';
import { AttachmentPickerComponent } from '@/shared/attachment-picker/attachment-picker.component';
import { DayPickerComponent } from '@/shared/day-picker/day-picker.component';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { PatientSearchComponent } from '@/shared/patient-search/patient-search.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { SlotPickerComponent } from '@/shared/slot-picker/slot-picker.component';
import { getApiErrorKey } from '@/utils/api-response';
import { addDays, clinicToday } from '@/utils/clinic-day';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { SameMobileAnswer, SameMobileDialogComponent } from '../same-mobile-dialog/same-mobile-dialog.component';

const DAYS_SHOWN = 7;

@Component({
  selector: 'app-appointment-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, Select, Textarea, ToggleSwitch,
    AttachmentPickerComponent, DayPickerComponent, DialogLayoutComponent, FormFieldComponent, PatientSearchComponent, SegmentedComponent,
    SlotPickerComponent,
  ],
  templateUrl: './appointment-modal.component.html',
  styleUrl: './appointment-modal.component.scss',
  providers: [FreeSlotsService],
})
export class AppointmentModalComponent extends BasePopupComponent<Appointment> {
  declare model: Appointment;
  declare form: FormGroup;

  private data = inject<{ model: Appointment; viewMode: ViewModeEnum }>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private branchService = inject(BranchService);
  private patientService = inject(PatientService);
  private settingService = inject(DoctorSettingService);
  protected readonly attachments = inject(PaymentAttachmentService);
  private dialog = inject(MatDialog);
  private destroyRef = inject(DestroyRef);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly freeSlots = inject(FreeSlotsService);

  protected isCreateMode = true;
  protected days: string[] = [];
  protected readonly branches = signal<Branch[]>([]);
  protected readonly branchesFailed = signal(false);
  protected readonly isTimeOptional = signal(false);
  protected readonly saving = signal(false);
  // The booking is for a patient chosen from the clinic's files
  protected readonly isRegistered = signal(false);

  // The transfer of a fee that is paid electronically
  protected readonly attachment = signal<File | null>(null);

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
  }

  override buildForm(): void {
    this.form = this.fb.group(this.model.buildForm());
    this.isRegistered.set(!!this.model.fkPatientId);
    if (this.isRegistered()) this.lockPatient();
    this.watchTimeRule();
    this.freeSlots.watch(this.form, this.isCreateMode ? null : this.model);
    this.loadBranches();
    this.loadPaymentMethods();
    // An unpaid fee has no transfer
    this.form.get('paymentStatus')!.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((status) => {
      if (status === PaymentStatus.Unpaid) this.attachment.set(null);
    });
  }

  // The patient's own details are edited in the patient's file
  private lockPatient(): void {
    this.form.get('patientName')!.disable();
    this.form.get('patientMobile')!.disable();
  }

  protected choosePatient(patient: Patient): void {
    this.model.fkPatientId = patient.id;
    this.form.patchValue({ patientName: patient.name, patientMobile: patient.mobile });
    this.lockPatient();
    this.isRegistered.set(true);
  }

  protected clearPatient(): void {
    this.model.fkPatientId = 0;
    this.form.get('patientName')!.reset();
    this.form.get('patientMobile')!.reset();
    this.form.get('patientName')!.enable();
    this.form.get('patientMobile')!.enable();
    this.isRegistered.set(false);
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

  override beforeSave(_: Appointment, form: FormGroup): Observable<boolean> | boolean {
    if (form.invalid) {
      setTimeout(() => focusFirstInvalid(this.host.nativeElement));
      return false;
    }
    const isPatientKnown$ = this.isRegistered() ? of(true) : this.checkMobile();
    return isPatientKnown$.pipe(switchMap((isKnown) => (isKnown ? this.uploadAttachment() : of(false))));
  }

  protected get canAttach(): boolean {
    return this.form.value.paymentMethod === PaymentMethod.Electronic;
  }

  // A transfer means that the fee is paid
  protected attach(file: File | null): void {
    this.attachment.set(file);
    if (file) this.form.get('paymentStatus')!.setValue(PaymentStatus.Paid);
  }

  // False stops the save, so a booking isn't saved without the file that was attached to it
  private uploadAttachment(): Observable<boolean> {
    this.saving.set(true);
    return this.attachments.upload(this.canAttach ? this.attachment() : null).pipe(
      map((name) => {
        this.model.paymentAttachment = name;
        return true;
      }),
      catchError((error) => {
        this.saveFail(error);
        return of(false);
      })
    );
  }

  // Asks when the mobile belongs to a patient with another name. False stops the save.
  private checkMobile(): Observable<boolean> {
    const { patientName, patientMobile } = this.form.getRawValue();
    this.model.isNewPatient = false;
    this.saving.set(true);

    return this.patientService.getByMobile(patientMobile).pipe(
      switchMap((patients) => {
        const isKnownName = patients.some(({ name }) => name.toLowerCase() === patientName.trim().toLowerCase());
        return !patients.length || isKnownName ? of(true) : this.askWhichPatient(patientName, patients);
      }),
      catchError((error) => {
        this.saveFail(error);
        return of(false);
      })
    );
  }

  private askWhichPatient(name: string, patients: Patient[]): Observable<boolean> {
    return this.dialog
      .open<SameMobileDialogComponent, unknown, SameMobileAnswer>(SameMobileDialogComponent, {
        data: { name, patients },
        width: '100%',
        maxWidth: 'min(480px, calc(100vw - 24px))',
        direction: this.direction,
        ariaLabelledBy: 'same-mobile-title',
      })
      .afterClosed()
      .pipe(
        map((answer) => {
          if (answer === 'new') this.model.isNewPatient = true;
          else if (answer) this.choosePatient(answer);
          else this.saving.set(false);
          return !!answer;
        })
      );
  }

  override prepareModel(model: Appointment, form: FormGroup): Appointment {
    this.saving.set(true);
    return Object.assign(model.clone<Appointment>(), form.getRawValue());
  }

  override saveFail(error: Error): void {
    this.saving.set(false);
    this.toastr.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
    // Someone may have taken the time while the form was open
    this.freeSlots.reload();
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
}
