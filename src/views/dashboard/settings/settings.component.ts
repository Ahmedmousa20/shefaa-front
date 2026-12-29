import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SettingsTab } from '@/enums/settings-tab.enum';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { TabBookingPaymentComponent } from './tab-booking-payment/tab-booking-payment.component';
import { TabLinkDomainComponent } from './tab-link-domain/tab-link-domain.component';
import { TabPlanComponent } from './tab-plan/tab-plan.component';
import { TabProfileComponent } from './tab-profile/tab-profile.component';

@Component({
  selector: 'app-settings',
  imports: [
    PageHeaderComponent, SegmentedComponent,
    TabProfileComponent, TabBookingPaymentComponent, TabLinkDomainComponent, TabPlanComponent,
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  protected readonly tabs = SettingsTab;
  protected readonly options = [
    { label: 'SETTINGS.TAB_PROFILE', value: SettingsTab.Profile, icon: 'pi-user' },
    { label: 'SETTINGS.TAB_BOOKING', value: SettingsTab.Booking, icon: 'pi-credit-card' },
    { label: 'SETTINGS.TAB_DOMAIN', value: SettingsTab.Link, icon: 'pi-globe' },
    { label: 'SETTINGS.TAB_PLAN', value: SettingsTab.Plan, icon: 'pi-sparkles' },
  ];
  protected readonly active = signal(this.tabFromUrl());
  // A group opens on its first visit, then stays, so nothing typed is lost on the way to another
  protected readonly opened = signal(new Set([this.active()]));

  protected open(tab: SettingsTab): void {
    this.active.set(tab);
    this.opened.update((opened) => new Set(opened).add(tab));
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab }, replaceUrl: true });
  }

  private tabFromUrl(): SettingsTab {
    const tab = this.route.snapshot.queryParamMap.get('tab') as SettingsTab;
    return Object.values(SettingsTab).includes(tab) ? tab : SettingsTab.Profile;
  }
}
