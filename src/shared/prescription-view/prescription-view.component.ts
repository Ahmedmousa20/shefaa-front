import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Prescription, PrescriptionChange } from '@/models/clinic/prescription';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { PrescriptionService } from '@/services/clinic/prescription.service';
import { MedicalFilesComponent } from '@/shared/medical-files/medical-files.component';

// A saved prescription to read: its photos and drugs, and how it was before each change made after the visit
@Component({
  selector: 'app-prescription-view',
  imports: [NgTemplateOutlet, TranslatePipe, LocaleDatePipe, MedicalFilesComponent],
  templateUrl: './prescription-view.component.html',
})
export class PrescriptionViewComponent {
  readonly prescription = input.required<Prescription>();

  private service = inject(PrescriptionService);

  protected readonly changes = signal<PrescriptionChange[] | null>(null);
  protected readonly failed = signal(false);

  protected loadChanges(details: HTMLDetailsElement): void {
    if (!details.open || this.changes()) return;
    this.failed.set(false);
    this.service.getChanges(this.prescription().id!).subscribe({
      next: (changes) => this.changes.set(changes),
      error: () => this.failed.set(true),
    });
  }
}
