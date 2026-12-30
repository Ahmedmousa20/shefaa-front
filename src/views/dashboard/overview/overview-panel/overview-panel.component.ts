import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

// A titled card with a round link in its corner, or an action marked with "panelAction".
// Text under the title that isn't a plain translation goes in an element marked with "panelSubtitle".
@Component({
  selector: 'app-overview-panel',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './overview-panel.component.html',
  styleUrl: './overview-panel.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[attr.title]': 'null' },
})
export class OverviewPanelComponent {
  // Translation keys
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly linkLabel = input('');
  readonly link = input('');
  readonly icon = input('pi-arrow-up-right');
}
