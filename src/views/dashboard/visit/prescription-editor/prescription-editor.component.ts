import { Component, input, model, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PrescriptionItem } from '@/models/clinic/prescription';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { DrugEditorComponent } from '../drug-editor/drug-editor.component';

// The drugs of a prescription, with the form that adds the next one under them
@Component({
  selector: 'app-prescription-editor',
  imports: [TranslatePipe, LocaleNumberPipe, DrugEditorComponent],
  templateUrl: './prescription-editor.component.html',
  styleUrl: './prescription-editor.component.scss',
})
export class PrescriptionEditorComponent {
  readonly items = model.required<PrescriptionItem[]>();
  // The drugs of the patient's last prescription, to repeat them
  readonly lastItems = input<PrescriptionItem[]>([]);

  // Only one drug is open at a time: the one being edited, or a new one
  private readonly editor = viewChild.required(DrugEditorComponent);
  protected readonly editedIndex = signal<number | null>(null);

  // A new drug that is typed but not added yet, or one that is being edited
  hasOpenDrug(): boolean {
    return this.editedIndex() !== null || this.editor().hasName();
  }

  // Adds the drug that is still in the form. False when it has an error.
  commitOpenDrug(): boolean {
    return this.editor().commit();
  }

  protected add(item: PrescriptionItem): void {
    this.items.update((items) => [...items, item]);
  }

  protected replace(index: number, item: PrescriptionItem): void {
    this.items.update((items) => items.map((other, i) => (i === index ? item : other)));
    this.editedIndex.set(null);
  }

  protected edit(index: number): void {
    // What was typed for another drug isn't lost
    if (this.commitOpenDrug()) this.editedIndex.set(index);
  }

  protected remove(index: number): void {
    this.items.update((items) => items.filter((_, i) => i !== index));
  }

  protected repeatLast(): void {
    const names = this.items().map(({ drugName }) => drugName);
    this.items.update((items) => [...items, ...this.lastItems().filter(({ drugName }) => !names.includes(drugName))]);
  }
}
