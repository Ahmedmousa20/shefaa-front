import { booleanAttribute, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// A section of a doctor's page: a small title, a big one, and the content
@Component({
  selector: 'app-page-section',
  imports: [TranslatePipe],
  templateUrl: './page-section.component.html',
  styleUrl: './page-section.component.scss',
})
export class PageSectionComponent {
  // The section key: the links of the top bar scroll to it
  readonly key = input.required<string>();
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  // On the dark background
  readonly deep = input(false, { transform: booleanAttribute });
}
