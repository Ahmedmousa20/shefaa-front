import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { switchMap } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { VisitFee } from '@/models/clinic/account';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { PaymentAttachmentService } from '@/services/clinic/payment-attachment.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { AttachmentPickerComponent } from '@/shared/attachment-picker/attachment-picker.component';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';

// Collects the fee of a visit in one go: how it was paid, and the transfer if it was electronic
@Component({
  selector: 'app-collect-fee-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, LocaleNumberPipe, AttachmentPickerComponent, DialogLayoutComponent,
    FormFieldComponent, SegmentedComponent,
  ],
  templateUrl: './collect-fee-modal.component.html',
  styleUrl: './collect-fee-modal.component.scss',
})
export class CollectFeeModalComponent {
  private dialogRef = inject(MatDialogRef);
  private appointmentService = inject(AppointmentService);
  private attachmentService = inject(PaymentAttachmentService);
  private toast = inject(ToastService);

  protected readonly fee = inject<{ model: VisitFee }>(MAT_DIALOG_DATA).model;
  protected readonly form = inject(FormBuilder).nonNullable.group({ paymentMethod: [this.fee.paymentMethod] });
  protected readonly attachment = signal<File | null>(null);
  protected readonly saving = signal(false);
  protected readonly paymentMethod = PaymentMethod;
  protected readonly methods = signal([
    { label: 'BOOKING.CASH', value: PaymentMethod.Cash },
    { label: 'BOOKING.ELECTRONIC', value: PaymentMethod.Electronic },
  ]);

  constructor() {
    // Both stay on offer when this fails, and the API has the last word
    inject(DoctorSettingService).getPaymentMethods().subscribe({
      next: ({ acceptCash, acceptElectronic }) => {
        const accepted = { [PaymentMethod.Cash]: acceptCash, [PaymentMethod.Electronic]: acceptElectronic };
        // The method of the booking stays, even if it was turned off later
        this.methods.update((methods) => methods.filter(({ value }) => accepted[value] || value === this.fee.paymentMethod));
      },
      error: () => {},
    });
  }

  protected save(): void {
    const { paymentMethod } = this.form.getRawValue();
    const file = paymentMethod === PaymentMethod.Electronic ? this.attachment() : null;

    this.saving.set(true);
    this.attachmentService
      .upload(file)
      .pipe(switchMap((attachment) => this.appointmentService.collectFee(this.fee.appointmentId, { paymentMethod, attachment })))
      .subscribe({
        next: () => {
          this.toast.show('success', 'APPOINTMENTS.FEE_COLLECTED');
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
