import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

// The title band at the top of every company page but the first
@Component({
  selector: 'app-company-hero',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './company-hero.component.html',
  styleUrl: './company-hero.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[attr.title]': 'null' },
})
export class CompanyHeroComponent {
  // Translation keys
  readonly title = input.required<string>();
  readonly text = input.required<string>();
}
