import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { MenuItem } from 'primeng/api';

// Heading of the list pages. The breadcrumb itself is drawn once, by the main layout.
@Component({
  selector: 'app-breed-crumb',
  imports: [TranslatePipe],
  templateUrl: './breed-crumb.component.html',
  styleUrl: './breed-crumb.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[attr.title]': 'null' },
})
export class BreedCrumbComponent {
  @Input() breadcrumbs: MenuItem[] = [];
  @Input() homeTitle?: string;
  @Input() title = '';
}
