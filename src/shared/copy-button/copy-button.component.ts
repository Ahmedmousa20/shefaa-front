import { Component, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-copy-button',
  imports: [TranslatePipe],
  templateUrl: './copy-button.component.html',
  styleUrl: './copy-button.component.scss',
})
export class CopyButtonComponent {
  readonly text = input.required<string>();
  protected readonly state = signal<'COPY' | 'COPIED' | 'COPY_FAILED'>('COPY');

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.text());
      this.state.set('COPIED');
    } catch {
      this.state.set('COPY_FAILED');
    }
    setTimeout(() => this.state.set('COPY'), 2000);
  }
}
