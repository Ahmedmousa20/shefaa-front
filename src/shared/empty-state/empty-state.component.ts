import { booleanAttribute, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// Shown when a list has nothing in it, or couldn't be loaded. A button, such as "try again", goes inside the tag.
@Component({
  selector: 'app-empty-state',
  imports: [TranslatePipe],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
})
export class EmptyStateComponent {
  readonly icon = input('pi-inbox');
  // Translation keys
  readonly title = input.required<string>();
  readonly hint = input('');
  readonly error = input(false, { transform: booleanAttribute });
}
