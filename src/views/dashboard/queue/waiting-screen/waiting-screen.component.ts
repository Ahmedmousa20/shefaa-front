import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { AuthService } from '@/services/auth/auth.service';
import { LanguageService } from '@/services/shared/language.service';

@Component({
  selector: 'app-waiting-screen',
  imports: [CommonModule, TranslateModule],
  templateUrl: './waiting-screen.component.html',
  styleUrl: './waiting-screen.component.scss',
})
export class WaitingScreenComponent implements OnInit, OnDestroy {
  router = inject(Router);
  authService = inject(AuthService);
  private language = inject(LanguageService);
  currentPatient: string | null = null;
  nextPatient: string | null = null;
  currentTime = '';
  private refreshInterval: any;
  private clockInterval: any;

  get doctorName(): string { return this.authService.getUser().value?.displayName ?? ''; }

  ngOnInit(): void {
    this.updateClock();
    this.clockInterval = setInterval(() => this.updateClock(), 1000);
    this.refreshInterval = setInterval(() => this.loadData(), 15000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
    if (this.clockInterval) clearInterval(this.clockInterval);
  }

  updateClock(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString(this.language.getLocale(), { hour: '2-digit', minute: '2-digit' });
  }

  loadData(): void {
    // TODO: load waiting screen data
  }

  exit(): void { this.router.navigate(['/dashboard/queue']); }
}
