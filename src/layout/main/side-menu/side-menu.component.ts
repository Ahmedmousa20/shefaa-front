import { SharedService } from '@/services/shared.service';
import { Component, ElementRef, inject, OnDestroy, OnInit, viewChild } from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '@/services/auth/auth.service';
import { TranslatePipe } from '@ngx-translate/core';

interface ClinicMenuItem {
  label: string;
  icon: string;
  routerLink: string[];
  section: string;
  roles?: string[];
}

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [RouterModule, TranslatePipe, CdkTrapFocus],
  host: {
    '[class.sidebar-open]': 'sidebarVisible',
    '[class.sidebar-collapsed]': 'collapsed',
  },
  templateUrl: './side-menu.component.html',
  styleUrl: './side-menu.component.scss',
})
export class SideMenuComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  sharedService = inject(SharedService);
  sidebarVisible = true;
  collapsed = false;
  isMobile = false;
  showSettings = false;
  private closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');
  private menuTrigger?: HTMLElement;
  private toggleSubscription!: Subscription;

  isAdmin = this.authService.isAdmin();
  adminItems: ClinicMenuItem[] = [
    { label: 'ADMIN.DOCTORS', icon: 'pi pi-users', routerLink: ['/admin/doctors'], section: 'admin' },
    { label: 'ADMIN.SUBSCRIPTIONS', icon: 'pi pi-credit-card', routerLink: ['/admin/subscriptions'], section: 'admin' },
    { label: 'ADMIN.CITIES', icon: 'pi pi-map-marker', routerLink: ['/admin/cities'], section: 'admin' },
    { label: 'ADMIN.SPECIALTIES', icon: 'pi pi-tags', routerLink: ['/admin/specialties'], section: 'admin' },
  ];

  // ── Clinic menu structure ──
  dailyWorkItems: ClinicMenuItem[] = [
    { label: 'SIDE_MENU.DASHBOARD', icon: 'pi pi-th-large', routerLink: ['/dashboard/overview'], section: 'daily' },
    { label: 'SIDE_MENU.QUEUE', icon: 'pi pi-list', routerLink: ['/dashboard/queue'], section: 'daily' },
    { label: 'SIDE_MENU.APPOINTMENTS', icon: 'pi pi-calendar', routerLink: ['/dashboard/appointments'], section: 'daily' },
    { label: 'SIDE_MENU.PATIENTS', icon: 'pi pi-users', routerLink: ['/dashboard/patients'], section: 'daily' },
  ];

  communicationItems: ClinicMenuItem[] = [
    { label: 'SIDE_MENU.WHATSAPP', icon: 'pi pi-comments', routerLink: ['/dashboard/whatsapp'], section: 'communication' },
    { label: 'SIDE_MENU.REMINDERS', icon: 'pi pi-bell', routerLink: ['/dashboard/reminders'], section: 'communication' },
    { label: 'SIDE_MENU.AUTOMATION', icon: 'pi pi-cog', routerLink: ['/dashboard/automation'], section: 'communication' },
  ];

  financeItems: ClinicMenuItem[] = [
    { label: 'SIDE_MENU.ACCOUNTS', icon: 'pi pi-wallet', routerLink: ['/dashboard/accounts'], section: 'finance' },
  ];

  settingsItems: ClinicMenuItem[] = [
    { label: 'SIDE_MENU.TEAM', icon: 'pi pi-lock', routerLink: ['/dashboard/team'], section: 'settings' },
    { label: 'SIDE_MENU.BRANCHES', icon: 'pi pi-building', routerLink: ['/dashboard/branches'], section: 'settings' },
    { label: 'SIDE_MENU.ONLINE_APPEARANCE', icon: 'pi pi-eye', routerLink: ['/dashboard/profile-page'], section: 'settings' },
    { label: 'SIDE_MENU.PUBLIC_PAGE', icon: 'pi pi-globe', routerLink: ['/dashboard/profile-page'], section: 'settings' },
    { label: 'SIDE_MENU.SUBSCRIPTION', icon: 'pi pi-credit-card', routerLink: ['/dashboard/upgrade'], section: 'settings' },
    { label: 'SIDE_MENU.SETTINGS', icon: 'pi pi-sliders-h', routerLink: ['/dashboard/settings'], section: 'settings' },
  ];

  get doctorName(): string {
    return this.authService.getUser().value?.displayName ?? '';
  }

  get doctorSpecialty(): string {
    return this.authService.getUser().value?.specialtyName ?? '';
  }

  private resizeListener = () => this.checkScreenSize();

  constructor() {
    window.addEventListener('resize', this.resizeListener);
  }

  ngOnInit(): void {
    this.checkScreenSize();
    this.toggleSubscription = this.sharedService.sideMenuToggle$.subscribe(() => {
      this.toggleSidebar();
    });
  }

  toggleSettings(): void {
    this.showSettings = !this.showSettings;
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.resizeListener);
    if (this.toggleSubscription) {
      this.toggleSubscription.unsubscribe();
    }
  }

  checkScreenSize(): void {
    // Below the lg breakpoint (1024px) the sidebar is a slide-over
    const isMobile = window.innerWidth < 1024;
    if (isMobile === this.isMobile) return;

    this.menuTrigger = undefined;
    this.isMobile = isMobile;
    this.sidebarVisible = !isMobile;
    this.collapsed = false;
  }

  toggleSidebar(): void {
    if (!this.isMobile) {
      this.collapsed = !this.collapsed;
      return;
    }

    if (this.sidebarVisible) {
      this.closeSidebar();
      return;
    }

    this.sidebarVisible = true;
    if (this.isMobile) {
      const activeElement = document.activeElement;
      this.menuTrigger = activeElement instanceof HTMLElement ? activeElement : undefined;
      requestAnimationFrame(() => {
        if (this.sidebarVisible) this.closeButton().nativeElement.focus({ preventScroll: true });
      });
    }
  }

  closeSidebar(): void {
    this.sidebarVisible = false;
    this.menuTrigger?.focus({ preventScroll: true });
    this.menuTrigger = undefined;
  }

  logout(): void {
    // The auth interceptor clears the user and opens the login page when the call succeeds
    this.authService.logout();
  }
}
