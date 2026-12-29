import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, fromEvent } from 'rxjs';
import { ThemeService } from '@/services/shared/theme.service';
import { PAGE_PREVIEW_READY, PagePreviewMessage } from '@/models/clinic/page-config/page-content';
import { DoctorProfileComponent } from '../doctor-profile/doctor-profile.component';

// The page inside the frame of the page editor. The editor sends it the draft after every change.
@Component({
  selector: 'app-page-preview',
  imports: [TranslatePipe, DoctorProfileComponent],
  templateUrl: './page-preview.component.html',
  styleUrl: './page-preview.component.scss',
})
export class PagePreviewComponent {
  protected readonly message = signal<PagePreviewMessage | null>(null);

  constructor() {
    inject(ThemeService).useLight();
    const window = inject(DOCUMENT).defaultView!;
    fromEvent<MessageEvent<PagePreviewMessage>>(window, 'message')
      .pipe(
        // Only the editor that holds this frame, on the same site
        filter(({ origin, source, data }) => origin === window.location.origin && source === window.parent && !!data?.doctor),
        takeUntilDestroyed()
      )
      .subscribe(({ data }) => this.message.set(data));
    window.parent.postMessage(PAGE_PREVIEW_READY, window.location.origin);
  }
}
