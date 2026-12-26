import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-publish-success',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './publish-success.component.html',
  styleUrl: './publish-success.component.scss',
})
export class PublishSuccessComponent {
  @Input() slug = '';
  @Output() enterDashboard = new EventEmitter<void>();
  copied = false;

  get fullUrl(): string { return `${window.location.origin}/d/${this.slug}`; }

  copyUrl(): void {
    navigator.clipboard.writeText(this.fullUrl);
    this.copied = true;
    setTimeout(() => this.copied = false, 2000);
  }

  preview(): void { window.open(this.fullUrl, '_blank'); }
}
