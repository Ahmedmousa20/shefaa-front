import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { WhatsAppService } from '@/services/clinic/whatsapp.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';

// Says whether messages are really being sent. The answer comes from the API.
@Component({
  selector: 'app-whatsapp',
  imports: [RouterLink, TranslatePipe, LocaleNumberPipe, EmptyStateComponent, ListSkeletonComponent, PageHeaderComponent],
  templateUrl: './whatsapp.component.html',
  styleUrl: './whatsapp.component.scss',
})
export class WhatsappComponent implements OnInit {
  private service = inject(WhatsAppService);

  readonly usage = signal<{ sent: number; isConnected: boolean } | null>(null);
  readonly failed = signal(false);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.failed.set(false);
    this.service.getUsage().subscribe({ next: (usage) => this.usage.set(usage), error: () => this.failed.set(true) });
  }
}
