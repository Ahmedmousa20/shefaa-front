import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, ElementRef, HostListener, inject, OnDestroy, OnInit, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@/enums/local-storage-enum';
import { UserRole } from '@/enums/user-role.enum';
import { InitialsPipe } from '@/pipes/initials.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { SharedService } from '@/services/shared.service';
import { LanguageService } from '@/services/shared/language.service';
import { LocalStorageService } from '@/services/shared/local-storage.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { ADMIN_MENU, CLINIC_MENU, MenuGroup, MenuItem } from './menu-items';

@Component({
  selector: 'app-side-menu',
  imports: [RouterLink, RouterLinkActive, TranslatePipe, CdkTrapFocus, BrandLogoComponent, InitialsPipe],
  host: {
    '[class.sidebar-open]': 'sidebarVisible',
    '[class.sidebar-collapsed]': 'collapsed',
  },
  templateUrl: './side-menu.component.html',
  styleUrl: './side-menu.component.scss',
})
export class SideMenuComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private sharedService = inject(SharedService);
  private planUsage = inject(PlanUsageService);
  private language = inject(LanguageService);
  private storage = inject(LocalStorageService);

  sidebarVisible = true;
  collapsed = false;
  isMobile = false;
  readonly user = toSignal(this.authService.user$);
  readonly menu = this.visibleMenu();
  readonly homeLink = this.menu[0].items[0].link;

  private closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');
  private menuTrigger?: HTMLElement;
  private toggleSubscription?: Subscription;

  get specialty(): string {
    const user = this.user();
    return (this.language.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? user?.specialtyNameAr : user?.specialtyName) ?? '';
  }

  ngOnInit(): void {
    this.collapsed = this.storage.get(LOCALSTORAGE_ENUM.SIDEBAR_COLLAPSED) === true;
    this.checkScreenSize();
    this.toggleSubscription = this.sharedService.sideMenuToggle$.subscribe(() => this.toggleSidebar());
  }

  ngOnDestroy(): void {
    this.toggleSubscription?.unsubscribe();
  }

  isLocked(item: MenuItem): boolean {
    if (item.needs === 'assistants') return this.planUsage.usage()?.assistants.limit === 0;
    return item.needs === 'paidPlan' && this.planUsage.isTrial();
  }

  @HostListener('window:resize')
  checkScreenSize(): void {
    // Below the lg breakpoint (1024px) the sidebar is a slide-over
    const isMobile = window.innerWidth < 1024;
    if (isMobile === this.isMobile) return;

    this.menuTrigger = undefined;
    this.isMobile = isMobile;
    this.sidebarVisible = !isMobile;
    this.collapsed = !isMobile && this.storage.get(LOCALSTORAGE_ENUM.SIDEBAR_COLLAPSED) === true;
  }

  toggleSidebar(): void {
    if (!this.isMobile) {
      this.collapsed = !this.collapsed;
      this.storage.set(LOCALSTORAGE_ENUM.SIDEBAR_COLLAPSED, this.collapsed);
      return;
    }

    if (this.sidebarVisible) {
      this.closeSidebar();
      return;
    }

    const activeElement = document.activeElement;
    this.menuTrigger = activeElement instanceof HTMLElement ? activeElement : undefined;
    this.sidebarVisible = true;
    requestAnimationFrame(() => {
      if (this.sidebarVisible) this.closeButton().nativeElement.focus({ preventScroll: true });
    });
  }

  closeSidebar(): void {
    this.sidebarVisible = false;
    this.menuTrigger?.focus({ preventScroll: true });
    this.menuTrigger = undefined;
  }

  logout(): void {
    this.authService.logout();
  }

  private visibleMenu(): MenuGroup[] {
    const role = this.authService.getUser().value?.role ?? UserRole.Doctor;
    return (role === UserRole.Admin ? ADMIN_MENU : CLINIC_MENU)
      .map((group) => ({ ...group, items: group.items.filter((item) => (item.roles ?? [UserRole.Doctor]).includes(role)) }))
      .filter((group) => group.items.length > 0);
  }
}
