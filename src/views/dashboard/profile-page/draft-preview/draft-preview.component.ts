import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, fromEvent } from 'rxjs';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { PAGE_PREVIEW_READY, PagePreviewMessage } from '@/models/clinic/page-config/page-content';
import { PublicDoctorProfile } from '@/models/public/public-doctor-profile';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';

const WIDTHS = { desktop: 1280, mobile: 390 };

// The real page in a frame, with the draft in it, so its layout follows the width of the chosen screen
@Component({
  selector: 'app-draft-preview',
  imports: [TranslatePipe, SegmentedComponent],
  templateUrl: './draft-preview.component.html',
  styleUrl: './draft-preview.component.scss',
})
export class DraftPreviewComponent {
  private window = inject(DOCUMENT).defaultView!;
  private sanitizer = inject(DomSanitizer);
  private frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');
  private screen = viewChild.required<ElementRef<HTMLElement>>('screen');

  readonly doctor = input.required<PublicDoctorProfile>();
  readonly slug = input.required<string>();
  readonly unpublished = input(false);

  // On a phone the computer's version is too small to read
  protected readonly device = signal<keyof typeof WIDTHS>(this.window.innerWidth < 768 ? 'mobile' : 'desktop');
  protected readonly language = signal(LANGUAGE_ENUM.ARABIC);
  protected readonly devices = [
    { label: 'PROFILE_PAGE.DESKTOP', value: 'desktop' as const, icon: 'pi-desktop' },
    { label: 'PROFILE_PAGE.MOBILE', value: 'mobile' as const, icon: 'pi-mobile' },
  ];
  protected readonly languages = [
    { label: 'PROFILE_PAGE.ARABIC', value: LANGUAGE_ENUM.ARABIC },
    { label: 'PROFILE_PAGE.ENGLISH', value: LANGUAGE_ENUM.ENGLISH },
  ];
  // Safe to trust: a page of this app with one of two languages
  protected readonly url = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(`/page-preview?lang=${this.language()}`));
  private space = signal({ width: 0, height: 0 });
  protected readonly size = computed(() => {
    const width = WIDTHS[this.device()];
    const scale = Math.min(1, this.space().width / width) || 1;
    return { width, height: this.space().height / scale, scale };
  });
  private isReady = signal(false);

  constructor() {
    fromEvent<MessageEvent<unknown>>(this.window, 'message')
      .pipe(
        filter(({ origin, source, data }) => origin === this.window.location.origin && source === this.frame().nativeElement.contentWindow && data === PAGE_PREVIEW_READY),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.isReady.set(true);
        this.send();
      });
    effect(() => {
      this.doctor();
      if (this.isReady()) this.send();
    });

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(([{ contentRect }]) => this.space.set({ width: contentRect.width, height: contentRect.height }));
      observer.observe(this.screen().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private send(): void {
    const message: PagePreviewMessage = { slug: this.slug(), doctor: this.doctor() };
    this.frame().nativeElement.contentWindow?.postMessage(message, this.window.location.origin);
  }
}
