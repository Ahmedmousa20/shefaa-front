import { booleanAttribute, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// Title row of a page. The page's actions go inside the tag.
@Component({
  selector: 'app-page-header',
  imports: [TranslatePipe],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[attr.title]': 'null' },
})
export class PageHeaderComponent {
  // Translation keys
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly large = input(false, { transform: booleanAttribute });
}
