import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-queue',
  imports: [CommonModule, TranslateModule],
  templateUrl: './queue.component.html',
  styleUrl: './queue.component.scss',
})
export class QueueComponent implements OnInit, OnDestroy {
  router = inject(Router);
  withDoctor: any[] = [];
  waiting: any[] = [];
  expected: any[] = [];
  completed: any[] = [];
  private refreshInterval: any;

  ngOnInit(): void {
    this.loadQueue();
    this.refreshInterval = setInterval(() => this.loadQueue(), 30000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  loadQueue(): void {
    // TODO: Call appointment service to get today's queue
  }

  openWaitingScreen(): void {
    this.router.navigate(['/dashboard/queue/waiting-screen']);
  }
}
