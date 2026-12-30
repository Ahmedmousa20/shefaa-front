import { Component, model, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { transferFileError } from '@/utils/image-file';

// The optional picture or PDF of an electronic transfer
@Component({
  selector: 'app-attachment-picker',
  imports: [TranslatePipe, FormFieldComponent],
  templateUrl: './attachment-picker.component.html',
  styleUrl: './attachment-picker.component.scss',
})
export class AttachmentPickerComponent {
  readonly file = model<File | null>(null);
  protected readonly errorKey = signal('');

  protected choose(field: HTMLInputElement): void {
    const file = field.files?.[0];
    // So that choosing the same file again is noticed
    field.value = '';
    if (!file) return;
    this.errorKey.set(transferFileError(file));
    this.file.set(this.errorKey() ? null : file);
  }
}
