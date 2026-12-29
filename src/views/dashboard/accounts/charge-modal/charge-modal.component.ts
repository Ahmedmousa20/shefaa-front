import { Component, ElementRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { catchError, of, switchMap } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { ChargeFormData } from '@/models/clinic/account';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AccountService } from '@/services/clinic/account.service';
import { PaymentAttachmentService } from '@/services/clinic/payment-attachment.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { AttachmentPickerComponent } from '@/shared/attachment-picker/attachment-picker.component';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { PatientSearchComponent } from '@/shared/patient-search/patient-search.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { clinicToday } from '@/utils/clinic-day';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { notBlank } from '@/utils/validators';

// Adds a charge to a patient, with what they paid at once, or edits one
@Component({
  selector: 'app-charge-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, Textarea, LocaleNumberPipe,
    AttachmentPickerComponent, DialogLayoutComponent, FormFieldComponent, PatientSearchComponent, SegmentedComponent,
  ],
  templateUrl: './charge-modal.component.html',
  styleUrl: './charge-modal.component.scss',
})
export class ChargeModalComponent {
  private data = inject<{ model: ChargeFormData }>(MAT_DIALOG_DATA).model;
  private dialogRef = inject(MatDialogRef);
  private accountService = inject(AccountService);
  private attachmentService = inject(PaymentAttachmentService);
  private toast = inject(ToastService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly charge = this.data.charge;
  protected readonly patient = signal(this.data.patient);
  // Only a form that opened without a patient can change them
  protected readonly canChoosePatient = !this.data.charge && !this.data.patient;
  protected readonly patientMissing = signal(false);
  protected readonly saving = signal(false);
  protected readonly attachment = signal<File | null>(null);
  protected readonly today = clinicToday();
  // Only suggestions, so the form works without them
  protected readonly titles = toSignal(this.accountService.getChargeTitles().pipe(catchError(() => of([]))), { initialValue: [] });
  protected readonly methods = [
    { label: 'BOOKING.CASH', value: PaymentMethod.Cash },
    { label: 'BOOKING.ELECTRONIC', value: PaymentMethod.Electronic },
  ];

  protected readonly form = inject(FormBuilder).group({
    title: [this.charge?.title ?? '', [Validators.required, notBlank, Validators.maxLength(200)]],
    amount: [this.charge?.amount ?? null, [Validators.required, Validators.min(this.charge?.paid || 0.01), Validators.max(10_000_000)]],
    date: [this.charge?.date ?? this.today, Validators.required],
    paidNow: [null as number | null, Validators.min(0)],
    paymentMethod: [PaymentMethod.Cash],
    notes: [this.charge?.notes ?? '', Validators.maxLength(500)],
  });

  protected get remaining(): number {
    const { amount, paidNow } = this.form.value;
    return (amount ?? 0) - (paidNow ?? 0);
  }

  protected get canAttach(): boolean {
    return !this.charge && this.form.value.paymentMethod === PaymentMethod.Electronic;
  }

  protected choosePatient(patient: { id: number; name: string } | undefined): void {
    this.patient.set(patient);
    this.patientMissing.set(false);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    this.checkPaidNow();
    this.patientMissing.set(!this.charge && !this.patient());
    if (this.form.invalid || this.patientMissing() || this.remaining < 0) {
      setTimeout(() => focusFirstInvalid(this.host.nativeElement));
      return;
    }

    const { title, amount, date, paidNow, paymentMethod, notes } = this.form.getRawValue();
    const details = { title: title!, amount: amount!, date: date!, notes };
    const request = this.charge
      ? this.accountService.updateCharge(this.charge.chargeId!, details)
      : this.attachmentService.upload(this.canAttach ? this.attachment() : null).pipe(
          switchMap((attachment) => this.accountService.addCharge({
            ...details, patientId: this.patient()!.id, paidNow: paidNow ?? 0, paymentMethod: paymentMethod!, attachment,
          }))
        );

    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.toast.show('success', this.charge ? 'COMMON.SAVED_SUCCESSFULLY' : 'ACCOUNTS.CHARGE_ADDED');
        this.dialogRef.close(DIALOG_ENUM.OK);
      },
      error: (error) => {
        this.saving.set(false);
        this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
      },
    });
  }

  // A transfer file belongs to a payment, so with one the paid amount is needed
  private checkPaidNow(): void {
    const { paidNow } = this.form.controls;
    paidNow.updateValueAndValidity();
    if (this.canAttach && this.attachment() && !paidNow.value) paidNow.setErrors({ required: true });
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
