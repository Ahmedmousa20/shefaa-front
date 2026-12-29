import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LandingNavbarComponent } from './landing-navbar.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LandingNavbarComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent {
  readonly year = new Date().getFullYear();

  plans = [
    { name: 'SUBSCRIPTION.STARTER', price: 499, branches: 1, assistants: 1, whatsapp: 300 },
    { name: 'SUBSCRIPTION.PRO', price: 999, branches: 3, assistants: 3, whatsapp: 1500 },
    { name: 'SUBSCRIPTION.CLINIC', price: 2499, branches: 10, assistants: 15, whatsapp: 6000 },
  ];

  steps = [
    { icon: '📝', title: 'LANDING.STEP_ACCOUNT', desc: 'LANDING.STEP_ACCOUNT_DESC' },
    { icon: '🌐', title: 'LANDING.STEP_PAGE', desc: 'LANDING.STEP_PAGE_DESC' },
    { icon: '📅', title: 'LANDING.STEP_BOOKINGS', desc: 'LANDING.STEP_BOOKINGS_DESC' },
  ];
}
