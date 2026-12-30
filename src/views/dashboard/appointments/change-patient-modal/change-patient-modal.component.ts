import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { Appointment } from '@/models/clinic/appointment';
import { Patient } from '@/models/clinic/patient';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { PatientSearchComponent } from '@/shared/patient-search/patient-search.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { isSameName } from '@/utils/person-name';
import { mobileNumber, notBlank } from '@/utils/validators';

// Corrects a booking that went into the file of the wrong patient
@Component({
  selector: 'app-change-patient-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, DialogLayoutComponent, FormFieldComponent, PatientSearchComponent, SegmentedComponent,
  ],
  templateUrl: './change-patient-modal.component.html',
})
export class ChangePatientModalComponent {
  private dialogRef = inject(MatDialogRef);
  private appointmentService = inject(AppointmentService);
  private toast = inject(ToastService);

  protected readonly appointment = inject<{ model: Appointment }>(MAT_DIALOG_DATA).model;
  // The name typed online is kept, so a new file can start with it
  private readonly bookedName = this.appointment.bookedName ?? '';
  private readonly wasAnotherName = !!this.bookedName && !isSameName(this.bookedName, this.appointment.patientName ?? '');

  protected readonly kinds = [
    { label: 'APPOINTMENTS.REGISTERED_PATIENT', value: false },
    { label: 'PATIENTS.NEW_PATIENT', value: true },
  ];
  protected readonly isNew = signal(this.wasAnotherName);
  protected readonly chosen = signal<Patient | null>(null);
  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    patientName: [this.wasAnotherName ? this.bookedName : '', [Validators.required, notBlank, Validators.minLength(2), Validators.maxLength(200)]],
    patientMobile: [this.appointment.bookedMobile ?? this.appointment.patientMobile ?? '', [Validators.required, mobileNumber]],
  });

  protected save(): void {
    if (this.isNew()) {
      this.form.markAllAsTouched();
      if (this.form.valid) this.change(this.form.getRawValue());
    } else {
      const patient = this.chosen();
      if (patient) this.change({ patientId: patient.id });
      else this.toast.show('error', 'APPOINTMENTS.CHOOSE_PATIENT_FIRST');
    }
  }

  private change(patient: Parameters<AppointmentService['changePatient']>[1]): void {
    this.saving.set(true);
    this.appointmentService.changePatient(this.appointment.id, patient).subscribe({
      next: () => {
        this.toast.show('success', 'APPOINTMENTS.UPDATED');
        this.dialogRef.close(DIALOG_ENUM.OK);
      },
      error: (error) => {
        this.saving.set(false);
        this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
      },
    });
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
