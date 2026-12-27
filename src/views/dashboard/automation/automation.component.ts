import { Component } from '@angular/core';
import { WhatsAppMessageType } from '@/enums/whatsapp-message-type.enum';
import { MessageLogComponent } from '@/shared/message-log/message-log.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';

@Component({
  selector: 'app-automation',
  imports: [MessageLogComponent, PageHeaderComponent],
  templateUrl: './automation.component.html',
  styleUrl: './automation.component.scss',
})
export class AutomationComponent {
  protected readonly types = [WhatsAppMessageType.Confirmation, WhatsAppMessageType.FollowUp];
}
