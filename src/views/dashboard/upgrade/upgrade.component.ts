import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-upgrade',
  imports: [CommonModule, TranslateModule],
  templateUrl: './upgrade.component.html',
  styleUrl: './upgrade.component.scss',
})
export class UpgradeComponent {
  billingCycle: 'monthly' | 'annual' = 'monthly';
  plans = [
    { name: 'SUBSCRIPTION.STARTER', price: 499, branches: 1, assistants: 1, whatsapp: 300 },
    { name: 'SUBSCRIPTION.PRO', price: 999, branches: 3, assistants: 3, whatsapp: 1500 },
    { name: 'SUBSCRIPTION.CLINIC', price: 2499, branches: 10, assistants: 15, whatsapp: 6000 },
  ];
}
