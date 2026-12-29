import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CompanyCtaComponent } from '../company-cta/company-cta.component';
import { CompanyHeroComponent } from '../company-hero/company-hero.component';

@Component({
  selector: 'app-company-features',
  imports: [TranslatePipe, CompanyCtaComponent, CompanyHeroComponent],
  templateUrl: './features.component.html',
})
export class FeaturesComponent {
  // Translation keys: FEATURES.<key>, _TAG and _TEXT
  protected readonly features = ['PAGE', 'BOOKING', 'QUEUE', 'RECORDS', 'TEAM', 'WHATSAPP'];
}
