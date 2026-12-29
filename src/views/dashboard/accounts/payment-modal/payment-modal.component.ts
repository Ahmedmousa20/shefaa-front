import { Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { switchMap } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { AccountCharge } from '@/models/clinic/account';
import { ChargeNamePipe } from '@/pipes/charge-name.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AccountService } from '@/services/clinic/account.service';
import { PaymentAttachmentService } from '@/services/clinic/payment-attachment.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { AttachmentPickerComponent } from '@/shared/attachment-picker/attachment-picker.component';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { clinicToday } from '@/utils/clinic-day';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';

// Records money that a patient paid towards one charge
@Component({
  selector: 'app-payment-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, ChargeNamePipe, LocaleNumberPipe,
    AttachmentPickerComponent, DialogLayoutComponent, FormFieldComponent, SegmentedComponent,
  ],
  templateUrl: './payment-modal.component.html',
  styleUrl: './payment-modal.component.scss',
})
export class PaymentModalComponent {
  private dialogRef = inject(MatDialogRef);
  private accountService = inject(AccountService);
  private attachmentService = inject(PaymentAttachmentService);
  private toast = inject(ToastService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly charge = inject<{ model: AccountCharge }>(MAT_DIALOG_DATA).model;
  protected readonly saving = signal(false);
  protected readonly attachment = signal<File | null>(null);
  protected readonly paymentMethod = PaymentMethod;
  protected readonly today = clinicToday();
  protected readonly methods = [
    { label: 'BOOKING.CASH', value: PaymentMethod.Cash },
    { label: 'BOOKING.ELECTRONIC', value: PaymentMethod.Electronic },
  ];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    amount: [null as number | null, [Validators.required, Validators.min(0.01), Validators.max(this.charge.remaining)]],
    date: [this.today, Validators.required],
    paymentMethod: [PaymentMethod.Cash],
    notes: ['', Validators.maxLength(500)],
  });

  protected payAll(): void {
    this.form.controls.amount.setValue(this.charge.remaining);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      focusFirstInvalid(this.host.nativeElement);
      return;
    }

    const { amount, ...details } = this.form.getRawValue();
    const file = details.paymentMethod === PaymentMethod.Electronic ? this.attachment() : null;
    const request = this.attachmentService
      .upload(file)
      .pipe(switchMap((attachment) => this.accountService.addPayment(this.charge.chargeId!, { ...details, amount: amount!, attachment })));

    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.toast.show('success', 'ACCOUNTS.PAYMENT_ADDED');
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
