import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// Progress through a form that is split in steps
@Component({
  selector: 'app-step-bar',
  imports: [TranslatePipe],
  templateUrl: './step-bar.component.html',
  styleUrl: './step-bar.component.scss',
})
export class StepBarComponent {
  // Translation keys
  readonly steps = input.required<string[]>();
  readonly label = input.required<string>();
  // Counted from 1
  readonly current = input.required<number>();
}
