import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CompanyHeroComponent } from '../company-hero/company-hero.component';

@Component({
  selector: 'app-company-about',
  imports: [TranslatePipe, CompanyHeroComponent],
  templateUrl: './about.component.html',
})
export class AboutComponent {
  // Translation keys: ABOUT.<key> and ABOUT.<key>_TEXT
  protected readonly promises = ['SEPARATE', 'ROLES', 'FILES', 'PASSWORDS', 'ACCESS', 'PLAIN'];
}
