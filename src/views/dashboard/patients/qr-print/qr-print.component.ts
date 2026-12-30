import { Location } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, forkJoin, switchMap } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { Patient } from '@/models/clinic/patient';
import { AuthService } from '@/services/auth/auth.service';
import { PatientLinkService } from '@/services/clinic/patient-link.service';
import { PatientService } from '@/services/clinic/patient.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { LanguageService } from '@/services/shared/language.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { CopyButtonComponent } from '@/shared/copy-button/copy-button.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { QrCodeComponent } from '@/shared/qr-code/qr-code.component';
import { getApiErrorKey } from '@/utils/api-response';

// A small card with the QR code of one patient, to print alone
@Component({
  selector: 'app-qr-print',
  imports: [TranslatePipe, CopyButtonComponent, EmptyStateComponent, QrCodeComponent],
  templateUrl: './qr-print.component.html',
  styleUrl: './qr-print.component.scss',
})
export class QrPrintComponent {
  private readonly patientId = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  private linkService = inject(PatientLinkService);
  private confirmation = inject(ConfirmationService);
  private toast = inject(ToastService);
  protected readonly location = inject(Location);
  protected readonly language = inject(LanguageService);
  protected readonly user = toSignal(inject(AuthService).user$);

  protected readonly patient = signal<Patient | null>(null);
  protected readonly link = signal('');
  protected readonly failed = signal(false);

  constructor() {
    forkJoin({ patient: inject(PatientService).getById(this.patientId), link: this.linkService.getLink(this.patientId) })
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: ({ patient, link }) => {
          this.patient.set(patient);
          this.link.set(link);
        },
        error: () => this.failed.set(true),
      });
  }

  protected regenerate(): void {
    this.confirmation
      .open({ messages: ['QR.CONFIRM_NEW'], confirmText: 'QR.NEW', danger: true })
      .afterClosed()
      .pipe(
        filter((answer) => answer === DIALOG_ENUM.OK),
        switchMap(() => this.linkService.regenerate(this.patientId))
      )
      .subscribe({
        next: (link) => {
          this.link.set(link);
          this.toast.show('success', 'QR.CHANGED');
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }

  protected print(): void {
    window.print();
  }
}
