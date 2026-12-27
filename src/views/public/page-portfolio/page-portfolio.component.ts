import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TranslatePipe } from '@ngx-translate/core';
import { PortfolioItemType } from '@/enums/portfolio-item-type.enum';
import { PortfolioEntry } from '@/models/public/public-doctor-profile';
import { videoPlayerUrl } from '@/utils/video-url';

// The entries of one kind: videos, achievements, photos, reviews or questions
@Component({
  selector: 'app-page-portfolio',
  imports: [TranslatePipe],
  templateUrl: './page-portfolio.component.html',
  styleUrl: './page-portfolio.component.scss',
})
export class PagePortfolioComponent {
  private sanitizer = inject(DomSanitizer);

  readonly type = input.required<PortfolioItemType>();
  readonly items = input.required<PortfolioEntry[]>();
  protected readonly types = PortfolioItemType;

  // Safe to trust: videoPlayerUrl builds the address from the id of a YouTube or Vimeo video
  protected readonly videos = computed(() =>
    this.type() !== PortfolioItemType.Video
      ? []
      : this.items().flatMap(({ url, title }): { player: SafeResourceUrl; title?: string | null }[] => {
          const player = videoPlayerUrl(url);
          return player ? [{ player: this.sanitizer.bypassSecurityTrustResourceUrl(player), title }] : [];
        })
  );
}
