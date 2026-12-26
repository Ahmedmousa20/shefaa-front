import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@/services/auth/auth.service';
import { DashboardOverview } from '@/models/clinic/dashboard/dashboard-overview';

@Component({
  selector: 'app-overview',
  imports: [CommonModule, TranslateModule],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
})
export class OverviewComponent implements OnInit {
  authService = inject(AuthService);
  overview: Partial<DashboardOverview> = {};

  get doctorName(): string {
    return this.authService.getUser().value?.displayName ?? '';
  }

  ngOnInit(): void {
    // TODO: load dashboard overview from API
  }
}
