import { computed, inject, Injectable, signal } from '@angular/core';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { PlanLimitsUsage } from '@/models/clinic/plan-limits-usage';
import { AuthService } from '@/services/auth/auth.service';
import { SubscriptionService } from '@/services/clinic/subscription.service';

// The plan of the signed-in doctor, shared by the subscription notice, the plan page, the menu and the locked screens
@Injectable({ providedIn: 'root' })
export class PlanUsageService {
  private authService = inject(AuthService);
  private subscriptionService = inject(SubscriptionService);

  readonly usage = signal<PlanLimitsUsage | null>(null);
  readonly failed = signal(false);
  readonly isTrial = computed(() => this.usage()?.plan === SubscriptionPlan.Trial);
  readonly isExpired = computed(() => this.usage()?.isExpired ?? false);
  readonly daysLeft = computed(() => {
    const expiresAt = this.usage()?.expiresAt;
    return expiresAt ? Math.max(0, Math.ceil((Date.parse(expiresAt) - Date.now()) / 86_400_000)) : 0;
  });

  // The notice is extra information, so a failure leaves it out instead of showing an error
  load(): void {
    this.usage.set(null);
    if (!this.authService.isDoctor()) return;
    this.refresh();
  }

  refresh(): void {
    if (!this.authService.isDoctor()) return;
    this.failed.set(false);
    this.subscriptionService.loadUsage().subscribe({ next: (usage) => this.usage.set(usage), error: () => this.failed.set(true) });
  }
}
