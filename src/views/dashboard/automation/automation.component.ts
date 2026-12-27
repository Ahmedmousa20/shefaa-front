import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';

@Component({
  selector: 'app-automation',
  imports: [RouterLink, TranslatePipe, EmptyStateComponent, PageHeaderComponent],
  templateUrl: './automation.component.html',
  styleUrl: './automation.component.scss',
})
export class AutomationComponent {}
