import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DemoFormComponent } from '../demo-form/demo-form.component';

// What happens after asking for a demo, beside the form itself
@Component({
  selector: 'app-demo-section',
  imports: [TranslatePipe, DemoFormComponent],
  templateUrl: './demo-section.component.html',
  styleUrl: './demo-section.component.scss',
})
export class DemoSectionComponent {
  protected readonly steps = ['SEND', 'SAVED', 'CALL'];
}
