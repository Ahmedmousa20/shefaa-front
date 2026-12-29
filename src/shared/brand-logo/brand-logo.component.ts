import { booleanAttribute, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

// The mark comes from the logo pack. The name is live text, because the pack's images depend on
// fonts that are not embedded in them.
@Component({
  selector: 'app-brand-logo',
  imports: [TranslatePipe],
  templateUrl: './brand-logo.component.html',
  styleUrl: './brand-logo.component.scss',
})
export class BrandLogoComponent {
  readonly markOnly = input(false, { transform: booleanAttribute });
}
