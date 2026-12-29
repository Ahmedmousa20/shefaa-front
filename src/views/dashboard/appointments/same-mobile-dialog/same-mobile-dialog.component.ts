import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { Patient } from '@/models/clinic/patient';

// One of the registered patients, or a new file with the same number
export type SameMobileAnswer = Patient | 'new';

// Opens when the mobile of a new booking belongs to a patient with another name, like a mother who books for her child
@Component({
  selector: 'app-same-mobile-dialog',
  imports: [TranslatePipe],
  templateUrl: './same-mobile-dialog.component.html',
  styleUrl: './same-mobile-dialog.component.scss',
})
export class SameMobileDialogComponent {
  protected readonly data = inject<{ name: string; patients: Patient[] }>(MAT_DIALOG_DATA);
  private dialogRef = inject<MatDialogRef<SameMobileDialogComponent, SameMobileAnswer>>(MatDialogRef);

  protected answer(answer?: SameMobileAnswer): void {
    this.dialogRef.close(answer);
  }
}
