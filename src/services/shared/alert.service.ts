import { inject, Injectable } from '@angular/core';
import { ToastService } from './toast-service.service';

// The messages of the admin lists and dialogs, shown the same way as everywhere else in the app
@Injectable({
  providedIn: 'root',
})
export class AlertService {
  private toast = inject(ToastService);

  showSuccessMessage(params: { messages?: string[] }): void {
    this.show('success', params.messages ?? ['COMMON.SAVED_SUCCESSFULLY']);
  }

  showErrorMessage(params: { messages?: string[] }): void {
    this.show('error', params.messages ?? ['COMMON.ERROR_OCCURRED']);
  }

  private show(severity: 'success' | 'error', messages: string[]): void {
    messages.forEach((message) => this.toast.show(severity, message));
  }
}
