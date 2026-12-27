import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { LOCALSTORAGE_ENUM } from '@/enums/local-storage-enum';
import { LocalStorageService } from '@/services/shared/local-storage.service';

// Light is the default; the choice is kept in this browser.
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private document = inject(DOCUMENT);
  private storage = inject(LocalStorageService);

  readonly isDark = signal(false);

  init(): void {
    this.apply(this.storage.get(LOCALSTORAGE_ENUM.THEME) === 'dark');
  }

  // The doctors' pages have their own colours, whatever theme the dashboard uses in this browser
  useLight(): void {
    this.apply(false);
  }

  toggle(): void {
    this.apply(!this.isDark());
    this.storage.set(LOCALSTORAGE_ENUM.THEME, this.isDark() ? 'dark' : 'light');
  }

  private apply(isDark: boolean): void {
    this.isDark.set(isDark);
    this.document.documentElement.classList.toggle('dark', isDark);
  }
}
