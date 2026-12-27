import { Component } from '@angular/core';
import { DemoSectionComponent } from '../demo-section/demo-section.component';
import { CompanyHeroComponent } from '../company-hero/company-hero.component';

@Component({
  selector: 'app-company-contact',
  imports: [CompanyHeroComponent, DemoSectionComponent],
  templateUrl: './contact.component.html',
})
export class ContactComponent {}
