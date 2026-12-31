import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { SubscriptionPlan } from '@/enums/subscription-plan.enum';
import { SubscriptionPlanInfo } from '@/models/clinic/subscription-plan-info';
import { LocaleNamePipe } from '@/pipes/locale-name.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { SubscriptionService } from '@/services/clinic/subscription.service';
import { CompanyCtaComponent } from '../company-cta/company-cta.component';
import { CompanyHeroComponent } from '../company-hero/company-hero.component';

@Component({
  selector: 'app-company-solutions',
  imports: [RouterLink, TranslatePipe, LocaleNamePipe, LocaleNumberPipe, CompanyCtaComponent, CompanyHeroComponent],
  templateUrl: './solutions.component.html',
  styleUrl: './solutions.component.scss',
})
export class SolutionsComponent {
  // Translation keys: SOLUTIONS.<key>, _TEXT, _SOLVES_1.., _HAS_1..
  protected readonly solutions = [
    { key: 'SOLO', plan: SubscriptionPlan.Starter },
    { key: 'GROWING', plan: SubscriptionPlan.Pro },
    { key: 'CENTER', plan: SubscriptionPlan.Clinic },
  ];
  protected readonly demoSteps = ['TALK', 'SHOW', 'FIT'];
  // The limits come from the plans in the database. Without them the page only leaves that part out.
  private plans = toSignal(inject(SubscriptionService).loadPlans().pipe(catchError(() => of([] as SubscriptionPlanInfo[]))), { initialValue: [] as SubscriptionPlanInfo[] });

  protected planOf(id: SubscriptionPlan): SubscriptionPlanInfo | undefined {
    return this.plans().find((plan) => plan.id === id);
  }
}
