import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// Inside of every editing dialog. The buttons go in an element with the dialogActions attribute.
@Component({
  selector: 'app-dialog-layout',
  imports: [TranslatePipe],
  templateUrl: './dialog-layout.component.html',
  styleUrl: './dialog-layout.component.scss',
})
export class DialogLayoutComponent {
  // Translation keys
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly closed = output<void>();
}
