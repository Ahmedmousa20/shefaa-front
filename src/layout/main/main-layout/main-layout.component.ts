import { Component, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '@/services/auth/auth.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { HeaderComponent } from '../../core-layout/header/header.component';
import { SubscriptionNoticeComponent } from '../../core-layout/subscription-notice/subscription-notice.component';
import { SideMenuComponent } from '../side-menu/side-menu.component';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, TranslatePipe, HeaderComponent, SideMenuComponent, SubscriptionNoticeComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private planUsage = inject(PlanUsageService);

  private isAdmin = inject(AuthService).isAdmin();
  readonly homeLink = this.isAdmin ? '/admin' : '/dashboard';
  readonly homeLabel = this.isAdmin ? 'ADMIN.TITLE' : 'SHELL.MY_CLINIC';

  // The breadcrumb shows the title of the open route. The overview has none.
  readonly pageTitle = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.route.snapshot.firstChild?.data['title'] as string | undefined)
    )
  );

  ngOnInit(): void {
    this.planUsage.load();
  }
}
