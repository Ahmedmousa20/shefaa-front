import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PublicUrlService } from '@/services/shared/public-url.service';

@Component({
  selector: 'app-publish-success',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './publish-success.component.html',
  styleUrl: './publish-success.component.scss',
})
export class PublishSuccessComponent {
  readonly slug = input.required<string>();
  readonly photoFailed = input(false);

  private translate = inject(TranslateService);
  protected readonly urls = inject(PublicUrlService);
  protected readonly url = computed(() => this.urls.pageUrl(this.slug()));
  protected readonly copyState = signal<'idle' | 'done' | 'failed'>('idle');

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.url());
      this.copyState.set('done');
      setTimeout(() => this.copyState.set('idle'), 2000);
    } catch {
      this.copyState.set('failed');
    }
  }

  // The share sheet of the device, or WhatsApp where there is none
  protected share(): void {
    const text = this.translate.instant('AUTH.SHARE_TEXT');
    if (navigator.share) {
      // Closing the sheet without sharing rejects too
      navigator.share({ text, url: this.url() }).catch(() => {});
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${this.url()}`)}`, '_blank', 'noopener');
  }
}
