import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { catchError, EMPTY, forkJoin, startWith, Subject, merge, switchMap } from 'rxjs';
import { AUTOMATION_TRIGGERS, AUTOMATION_UNITS, AUTOMATION_VISIT_TYPES } from '@/constants/automation';
import { AutomationTrigger, WhatsAppTemplateStatus } from '@/enums/automation.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { AutomationRule } from '@/models/clinic/automation-rule';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { MessagePreviewPipe } from '@/pipes/message-preview.pipe';
import { AutomationRuleService } from '@/services/clinic/automation-rule.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { WhatsAppService } from '@/services/clinic/whatsapp.service';
import { SharedService } from '@/services/shared.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { getApiErrorKey } from '@/utils/api-response';

// The WhatsApp messages that go out by themselves with every booking
@Component({
  selector: 'app-automation',
  imports: [
    FormsModule, TranslatePipe, ToggleSwitch, LocaleNumberPipe, MessagePreviewPipe,
    EmptyStateComponent, ListSkeletonComponent, PageHeaderComponent,
  ],
  templateUrl: './automation.component.html',
  styleUrl: './automation.component.scss',
})
export class AutomationComponent {
  private service = inject(AutomationRuleService);
  private whatsApp = inject(WhatsAppService);
  private planUsage = inject(PlanUsageService);
  private toast = inject(ToastService);
  protected readonly dialogs = inject(ClinicDialogsService);

  protected readonly rules = signal<AutomationRule[] | null>(null);
  protected readonly usage = computed(() => this.planUsage.usage()?.automations);
  protected readonly isConnected = signal(false);
  protected readonly failed = signal(false);
  protected readonly reload$ = new Subject<void>();

  protected readonly visitTypes = AUTOMATION_VISIT_TYPES;
  protected readonly triggers = AUTOMATION_TRIGGERS;
  protected readonly units = AUTOMATION_UNITS;
  protected readonly Trigger = AutomationTrigger;
  protected readonly VisitType = VisitType;
  protected readonly TextStatus = WhatsAppTemplateStatus;

  constructor() {
    merge(this.reload$, inject(SharedService).clinicDataSaved$)
      .pipe(
        startWith(null),
        switchMap(() =>
          forkJoin([this.service.load(), this.whatsApp.getUsage()]).pipe(
            catchError(() => {
              this.failed.set(true);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe(([rules, usage]) => {
        this.failed.set(false);
        this.isConnected.set(usage.isConnected);
        this.rules.set(rules);
        // Only now, because a new clinic gets its starting rules with this first load
        this.planUsage.refresh();
      });
  }

  protected setActive(rule: AutomationRule, isActive: boolean): void {
    this.show(rule, isActive);
    this.service.setActive(rule.id, isActive).subscribe({
      next: () => {
        this.planUsage.refresh();
        this.toast.show('success', isActive ? 'AUTOMATION.TURNED_ON' : 'AUTOMATION.TURNED_OFF');
      },
      error: (error) => {
        this.show(rule, !isActive);
        this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
      },
    });
  }

  private show({ id }: AutomationRule, isActive: boolean): void {
    this.rules.update((rules) => rules!.map((rule) => (rule.id === id ? Object.assign(rule.clone<AutomationRule>(), { isActive }) : rule)));
  }
}
