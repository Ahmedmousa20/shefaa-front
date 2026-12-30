import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, switchMap } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { DOCUMENT_TYPES } from '@/models/clinic/medical-document';
import { RecordDocument } from '@/models/clinic/patient-record';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { MedicalDocumentService } from '@/services/clinic/medical-document.service';
import { SharedService } from '@/services/shared.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { MedicalFilesComponent } from '@/shared/medical-files/medical-files.component';
import { getApiErrorKey } from '@/utils/api-response';

// One paper of a patient with its files. Only the doctor corrects and deletes it.
@Component({
  selector: 'app-document-card',
  imports: [TranslatePipe, LocaleDatePipe, MedicalFilesComponent],
  templateUrl: './document-card.component.html',
})
export class DocumentCardComponent {
  readonly document = input.required<RecordDocument>();
  readonly filesPath = input('medical-documents/files');
  // Off for the document of another doctor
  readonly editable = input(true);
  readonly patient = input.required<{ id: number; name: string }>();

  private service = inject(MedicalDocumentService);
  private dialogs = inject(ClinicDialogsService);
  private confirmation = inject(ConfirmationService);
  private sharedService = inject(SharedService);
  private toast = inject(ToastService);

  private readonly isDoctor = inject(AuthService).isDoctor();
  protected readonly canEdit = computed(() => this.isDoctor && this.editable());
  protected readonly type = computed(() => DOCUMENT_TYPES.find(({ value }) => value === this.document().documentType)!);

  protected edit(): void {
    const { id, name } = this.patient();
    this.dialogs.editDocument({ patient: { id, name }, document: { ...this.document(), fkPatientId: id } });
  }

  protected delete(): void {
    this.confirmation
      .open({ messages: ['DOCUMENT.CONFIRM_DELETE'], confirmText: 'COMMON.DELETE', danger: true })
      .afterClosed()
      .pipe(
        filter((answer) => answer === DIALOG_ENUM.OK),
        switchMap(() => this.service.delete(this.document().id))
      )
      .subscribe({
        next: () => this.sharedService.clinicDataSaved$.next(),
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }
}
