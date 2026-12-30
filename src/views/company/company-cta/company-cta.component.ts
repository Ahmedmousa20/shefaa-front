import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

// The invitation to ask for a demo that ends the pages
@Component({
  selector: 'app-company-cta',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './company-cta.component.html',
  styleUrl: './company-cta.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[class]': 'look()', '[attr.title]': 'null' },
})
export class CompanyCtaComponent {
  // Translation keys
  readonly title = input.required<string>();
  readonly text = input('');
  // "row": beside each other. "stack": the button under the title. "night": centred on a dark panel.
  readonly look = input<'row' | 'stack' | 'night'>('row');
}
