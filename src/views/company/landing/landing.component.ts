import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DayCountPipe } from '@/pipes/day-count.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { TrialService } from '@/services/public/trial.service';
import { LanguageService } from '@/services/shared/language.service';
import { DemoSectionComponent } from '../demo-section/demo-section.component';
import { DeviceMockupComponent } from '../device-mockup/device-mockup.component';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, TranslatePipe, DayCountPipe, LocaleNumberPipe, DemoSectionComponent, DeviceMockupComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent {
  protected readonly trialDays = inject(TrialService).days;
  private language = toSignal(inject(LanguageService).languageChanged$);
  protected readonly bookingImage = computed(() => `assets/images/company/booking-${this.language()}.webp`);

  // Each one is a pair of translation keys: LANDING.<key> and LANDING.<key>_TEXT
  protected readonly steps = ['STEP_SIGN_UP', 'STEP_PAGE', 'STEP_BOOK'];
  protected readonly trial = ['TRIAL_PAGE', 'TRIAL_TOOLS', 'TRIAL_PATIENTS', 'TRIAL_MESSAGES'];
  protected readonly problems = ['DAY_APPOINTMENTS', 'DAY_RECORDS', 'DAY_VISITS', 'DAY_PRESCRIPTIONS', 'DAY_BRANCHES'];
  protected readonly statuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'WITH_DOCTOR', 'COMPLETED'];
  protected readonly benefits = [
    { title: 'FOR_TEAM', items: ['TEAM_VIEW', 'TEAM_FILE', 'TEAM_SCREEN', 'TEAM_ROLES'] },
    { title: 'FOR_PATIENTS', items: ['PATIENT_LINK', 'PATIENT_TIMES', 'PATIENT_FEES', 'PATIENT_BRANCH'] },
  ];
  protected readonly parts = [
    { key: 'PART_PAGE', icon: 'pi-id-card' },
    { key: 'PART_BRANCHES', icon: 'pi-building' },
    { key: 'PART_TEAM', icon: 'pi-users' },
    { key: 'PART_VISITS', icon: 'pi-file-edit' },
    { key: 'PART_WHATSAPP', icon: 'pi-whatsapp' },
  ];
  protected readonly questions = ['Q_APP', 'Q_WHATSAPP', 'Q_ASSISTANT', 'Q_PAGE', 'Q_PRIVACY', 'Q_PAY', 'Q_RECORDS', 'Q_PRICE'];
}
