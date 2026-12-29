import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { catchError, map, of } from 'rxjs';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { MedicalDocumentType } from '@/enums/medical-document-type.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { Appointment } from '@/models/clinic/appointment';
import { DOCUMENT_TYPES, DocumentFormData } from '@/models/clinic/medical-document';
import { PaginationParams } from '@/models/shared/pagination-params';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { MedicalDocumentService } from '@/services/clinic/medical-document.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { MedicalFilesComponent } from '@/shared/medical-files/medical-files.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { getApiErrorKey } from '@/utils/api-response';
import { clinicToday } from '@/utils/clinic-day';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { notBlank } from '@/utils/validators';

const MAX_VISITS = 50;

// Adds a paper to the file of a patient, or corrects one
@Component({
  selector: 'app-document-modal',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, Select, Textarea,
    DialogLayoutComponent, FormFieldComponent, MedicalFilesComponent, SegmentedComponent,
  ],
  providers: [LocaleDatePipe],
  templateUrl: './document-modal.component.html',
})
export class DocumentModalComponent {
  protected readonly data = inject<{ model: DocumentFormData }>(MAT_DIALOG_DATA).model;
  private dialogRef = inject(MatDialogRef);
  private service = inject(MedicalDocumentService);
  private appointmentService = inject(AppointmentService);
  private translate = inject(TranslateService);
  private localeDate = inject(LocaleDatePipe);
  private toast = inject(ToastService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly picker = viewChild.required(MedicalFilesComponent);

  private readonly document = this.data.document;
  protected readonly isEdit = !!this.document;
  protected readonly types = DOCUMENT_TYPES;
  protected readonly today = clinicToday();
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly files = signal(this.document?.files ?? []);
  protected readonly uploading = computed(() => this.picker().uploading() > 0);
  // Choosing a visit is optional, so the form works without the list
  protected readonly visits = toSignal(this.loadVisits().pipe(catchError(() => of([]))), { initialValue: [] });

  protected readonly form = inject(FormBuilder).group({
    documentType: [this.document?.documentType ?? (null as MedicalDocumentType | null), Validators.required],
    title: [this.document?.title ?? '', [Validators.required, notBlank, Validators.maxLength(200)]],
    documentDate: [this.document?.documentDate ?? this.today, Validators.required],
    fkAppointmentId: [this.document ? this.document.fkAppointmentId : this.data.appointmentId],
    notes: [this.document?.notes ?? '', Validators.maxLength(500)],
  });

  protected save(): void {
    if (this.saving() || this.uploading()) return;
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.files().length) {
      setTimeout(() => focusFirstInvalid(this.host.nativeElement));
      return;
    }

    const { documentType, title, documentDate, fkAppointmentId, notes } = this.form.getRawValue();
    const document = {
      fkPatientId: this.data.patient.id, documentType: documentType!, title: title!, documentDate: documentDate!,
      fkAppointmentId, notes, files: this.files(),
    };
    this.saving.set(true);
    (this.document ? this.service.update(this.document.id, document) : this.service.add(document)).subscribe({
      next: () => {
        this.toast.show('success', 'COMMON.SAVED_SUCCESSFULLY');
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

  // The bookings where the patient was seen. Assistants can't read the visits themselves.
  private loadVisits() {
    const page = Object.assign(new PaginationParams(), { pageNumber: 1, pageSize: MAX_VISITS });
    return this.appointmentService.loadPaginated(page, { patientId: this.data.patient.id } as never).pipe(
      map(({ list }) => list
        .filter(({ status }) => status === AppointmentStatus.WithDoctor || status === AppointmentStatus.Completed)
        .map((appointment) => ({ id: appointment.id, name: this.nameOf(appointment) })))
    );
  }

  private nameOf({ appointmentDate, visitType }: Appointment): string {
    const type = this.translate.instant(visitType === VisitType.FollowUp ? 'APPOINTMENTS.FOLLOWUP' : 'APPOINTMENTS.CONSULTATION');
    return `${type} · ${this.localeDate.transform(appointmentDate)}`;
  }
}
