import { Component, computed, effect, input, model, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { receiptError } from '@/utils/image-file';

// The picture of the transfer: chosen or dropped, and shown before it is sent
@Component({
  selector: 'app-receipt-picker',
  imports: [TranslatePipe],
  templateUrl: './receipt-picker.component.html',
  styleUrl: './receipt-picker.component.scss',
})
export class ReceiptPickerComponent {
  readonly file = model<File | null>(null);
  // The doctor tried to send without one
  readonly missing = input(false);

  protected readonly isOver = signal(false);
  protected readonly imageUrl = signal('');
  private fileError = signal('');
  protected readonly errorKey = computed(() => this.fileError() || (this.missing() && !this.file() ? 'SUBSCRIPTION.RECEIPT_REQUIRED' : ''));

  constructor() {
    effect((onCleanup) => {
      const file = this.file();
      const url = file ? URL.createObjectURL(file) : '';
      this.imageUrl.set(url);
      onCleanup(() => url && URL.revokeObjectURL(url));
    });
  }

  protected choose(field: HTMLInputElement): void {
    const file = field.files?.[0];
    // So that choosing the same file again is noticed
    field.value = '';
    this.take(file);
  }

  protected drop(event: DragEvent): void {
    event.preventDefault();
    this.isOver.set(false);
    this.take(event.dataTransfer?.files[0]);
  }

  protected dragOver(event: DragEvent): void {
    event.preventDefault();
    this.isOver.set(true);
  }

  private take(file?: File): void {
    if (!file) return;
    this.fileError.set(receiptError(file));
    this.file.set(this.fileError() ? null : file);
  }
}
