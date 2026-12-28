import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { WhatsAppAccount } from '@/models/clinic/whatsapp/whatsapp-account';
import { MetaSignupService } from '@/services/clinic/meta-signup.service';
import { WhatsAppAccountService } from '@/services/clinic/whatsapp-account.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { getApiErrorKey } from '@/utils/api-response';

// What the clinic needs, then Meta's own window
@Component({
  selector: 'app-link-number-modal',
  imports: [TranslatePipe, DialogLayoutComponent],
  templateUrl: './link-number-modal.component.html',
  styleUrl: './link-number-modal.component.scss',
})
export class LinkNumberModalComponent {
  private account = inject<{ model: WhatsAppAccount }>(MAT_DIALOG_DATA).model;
  private dialogRef = inject(MatDialogRef);
  private meta = inject(MetaSignupService);
  private service = inject(WhatsAppAccountService);
  private toast = inject(ToastService);

  protected readonly state = signal<'loading' | 'ready' | 'blocked' | 'linking'>('loading');
  // Translation key of what went wrong
  protected readonly error = signal('');
  protected readonly needs = ['FACEBOOK', 'NUMBER', 'PAYMENT'];

  constructor() {
    this.load();
  }

  protected load(): void {
    this.state.set('loading');
    this.meta.load(this.account.appId!, this.account.apiVersion!).then(
      () => this.state.set('ready'),
      () => this.state.set('blocked')
    );
  }

  protected async link(): Promise<void> {
    this.error.set('');
    const opened = this.meta.open(this.account.configurationId!);
    this.state.set('linking');
    try {
      const signup = await opened;
      if (!signup) {
        this.error.set('WHATSAPP.NOT_FINISHED');
      } else if (!signup.businessAccountId) {
        this.error.set('WHATSAPP.LINK_FAILED');
      } else {
        await firstValueFrom(this.service.connect(signup));
        this.toast.show('success', 'WHATSAPP.LINKED');
        this.dialogRef.close(DIALOG_ENUM.OK);
      }
    } catch (error) {
      this.error.set(getApiErrorKey(error, 'WHATSAPP.LINK_FAILED'));
    }
    this.state.set('ready');
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
