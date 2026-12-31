import { Component, DestroyRef, ElementRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { HumanCheckService } from '@/services/public/human-check.service';

interface Turnstile {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let script: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  return (script ??= new Promise((resolve, reject) => {
    const element = document.createElement('script');
    element.src = SCRIPT_URL;
    element.onload = () => resolve((window as unknown as { turnstile: Turnstile }).turnstile);
    element.onerror = () => {
      script = undefined;
      element.remove();
      reject(new Error('Turnstile did not load'));
    };
    document.head.appendChild(element);
  }));
}

// Cloudflare's check that a person fills in the form. It shows only when Cloudflare wants the visitor to click.
@Component({
  selector: 'app-human-check',
  template: '',
  host: { class: 'block empty:hidden' },
})
export class HumanCheckComponent implements OnInit {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private destroyRef = inject(DestroyRef);
  private service = inject(HumanCheckService);
  private isDestroyed = false;

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => (this.isDestroyed = true));
    this.service.siteKey$.pipe(filter(Boolean), takeUntilDestroyed(this.destroyRef)).subscribe((siteKey) => {
      loadTurnstile()
        .then((turnstile) => this.show(turnstile, siteKey))
        // The form is still sent, and the API says that the check is missing
        .catch(() => this.service.setToken(''));
    });
  }

  private show(turnstile: Turnstile, siteKey: string): void {
    if (this.isDestroyed) return;
    this.service.setToken(null);
    const id = turnstile.render(this.host.nativeElement, {
      sitekey: siteKey,
      language: document.documentElement.lang || 'auto',
      size: 'flexible',
      appearance: 'interaction-only',
      callback: (token: string) => this.service.setToken(token),
      'expired-callback': () => this.service.setToken(null),
    });
    this.service.used$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => turnstile.reset(id));
    this.destroyRef.onDestroy(() => turnstile.remove(id));
  }
}
