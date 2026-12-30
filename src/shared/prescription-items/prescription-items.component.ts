import { Component, input } from '@angular/core';
import { PrescriptionItem } from '@/models/clinic/prescription';

// The drugs of a prescription as a list to read, the same on the screen and on paper
@Component({
  selector: 'app-prescription-items',
  templateUrl: './prescription-items.component.html',
  styleUrl: './prescription-items.component.scss',
})
export class PrescriptionItemsComponent {
  readonly items = input.required<PrescriptionItem[]>();
}
