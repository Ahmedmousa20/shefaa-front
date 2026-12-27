import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { forkJoin } from 'rxjs';
import { WhatsAppMessageType } from '@/enums/whatsapp-message-type.enum';
import { WhatsAppMessage } from '@/models/clinic/whatsapp/whatsapp-message';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { WhatsAppService } from '@/services/clinic/whatsapp.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';

// What was really sent to the patients on WhatsApp, or a plain note that it isn't connected
@Component({
  selector: 'app-message-log',
  imports: [RouterLink, TranslatePipe, LocaleDatePipe, LocaleNumberPipe, EmptyStateComponent, ListSkeletonComponent],
  templateUrl: './message-log.component.html',
  styleUrl: './message-log.component.scss',
})
export class MessageLogComponent implements OnInit {
  private service = inject(WhatsAppService);

  // The texts of the page: NOT_READY.<name> and MESSAGES.<name>_HINT
  readonly name = input.required<'WHATSAPP' | 'REMINDERS' | 'AUTOMATION'>();
  // Only these kinds; empty shows all of them
  readonly types = input<WhatsAppMessageType[]>([]);

  protected readonly usage = signal<{ sent: number; limit?: number | null; isConnected: boolean } | null>(null);
  protected readonly failed = signal(false);
  private readonly all = signal<WhatsAppMessage[]>([]);
  protected readonly messages = computed(() => this.all().filter(({ messageType }) => !this.types().length || this.types().includes(messageType)));

  protected readonly typeKeys: Record<number, string> = {
    [WhatsAppMessageType.Confirmation]: 'MESSAGES.CONFIRMATION',
    [WhatsAppMessageType.Reminder]: 'MESSAGES.REMINDER_DAY',
    [WhatsAppMessageType.ReminderSoon]: 'MESSAGES.REMINDER_SOON',
    [WhatsAppMessageType.FollowUp]: 'MESSAGES.FOLLOW_UP',
  };

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    forkJoin([this.service.getUsage(), this.service.load()]).subscribe({
      next: ([usage, messages]) => {
        this.all.set(messages);
        this.usage.set(usage);
      },
      error: () => this.failed.set(true),
    });
  }
}
