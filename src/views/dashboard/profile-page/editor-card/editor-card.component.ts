import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// A card of the page editor: an icon, a title, a hint, and the fields inside the tag
@Component({
  selector: 'app-editor-card',
  imports: [TranslatePipe],
  templateUrl: './editor-card.component.html',
  styleUrl: './editor-card.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[attr.title]': 'null' },
})
export class EditorCardComponent {
  // The id of the title, which names the card
  readonly key = input.required<string>();
  readonly icon = input.required<string>();
  // Translation keys
  readonly title = input.required<string>();
  readonly hint = input.required<string>();
}
