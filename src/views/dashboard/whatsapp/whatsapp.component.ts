import { Component } from '@angular/core';
import { MessageLogComponent } from '@/shared/message-log/message-log.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';

@Component({
  selector: 'app-whatsapp',
  imports: [MessageLogComponent, PageHeaderComponent],
  templateUrl: './whatsapp.component.html',
  styleUrl: './whatsapp.component.scss',
})
export class WhatsappComponent {}
