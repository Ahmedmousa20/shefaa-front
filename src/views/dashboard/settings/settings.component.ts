import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TabProfileComponent } from './tab-profile/tab-profile.component';
import { TabBookingPaymentComponent } from './tab-booking-payment/tab-booking-payment.component';
import { TabLinkDomainComponent } from './tab-link-domain/tab-link-domain.component';
import { TabPlanComponent } from './tab-plan/tab-plan.component';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, TranslateModule, TabProfileComponent, TabBookingPaymentComponent, TabLinkDomainComponent, TabPlanComponent],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  activeTab = 0;
  tabs = [
    { key: 'SETTINGS.TAB_PROFILE', icon: 'pi pi-user' },
    { key: 'SETTINGS.TAB_BOOKING', icon: 'pi pi-calendar' },
    { key: 'SETTINGS.TAB_DOMAIN', icon: 'pi pi-globe' },
    { key: 'SETTINGS.TAB_PLAN', icon: 'pi pi-credit-card' },
  ];
}
