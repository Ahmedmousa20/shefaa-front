import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// Inside of every editing dialog. The buttons go in an element with the dialogActions attribute.
@Component({
  selector: 'app-dialog-layout',
  imports: [TranslatePipe],
  templateUrl: './dialog-layout.component.html',
  styleUrl: './dialog-layout.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[attr.title]': 'null' },
})
export class DialogLayoutComponent {
  // Translation keys
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly closed = output<void>();
}
