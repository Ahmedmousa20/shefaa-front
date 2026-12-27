import { Component } from '@angular/core';
import { WhatsAppMessageType } from '@/enums/whatsapp-message-type.enum';
import { MessageLogComponent } from '@/shared/message-log/message-log.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';

@Component({
  selector: 'app-reminders',
  imports: [MessageLogComponent, PageHeaderComponent],
  templateUrl: './reminders.component.html',
  styleUrl: './reminders.component.scss',
})
export class RemindersComponent {
  protected readonly types = [WhatsAppMessageType.Reminder, WhatsAppMessageType.ReminderSoon];
}
