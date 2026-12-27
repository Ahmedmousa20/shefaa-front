import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';

@Component({
  selector: 'app-reminders',
  imports: [RouterLink, TranslatePipe, EmptyStateComponent, PageHeaderComponent],
  templateUrl: './reminders.component.html',
  styleUrl: './reminders.component.scss',
})
export class RemindersComponent {}
