import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { DatePicker } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { Paginator } from 'primeng/paginator';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Textarea } from 'primeng/textarea';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { LanguageService } from '@/services/shared/language.service';
import { ThemeService } from '@/services/shared/theme.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { DialogLayoutComponent } from '@/shared/dialog-layout/dialog-layout.component';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { KpiCardComponent } from '@/shared/kpi-card/kpi-card.component';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { StatusBadgeComponent } from '@/shared/status-badge/status-badge.component';
import { UsageMeterComponent } from '@/shared/usage-meter/usage-meter.component';

// Every shared component with sample values, at /style-guide in development. It isn't part of a production build's routes.
@Component({
  selector: 'app-style-guide',
  imports: [
    ReactiveFormsModule, TranslatePipe, LocaleDatePipe, LocaleNumberPipe,
    DatePicker, InputText, Paginator, Select, TableModule, Textarea, ToggleSwitch,
    BrandLogoComponent, DialogLayoutComponent, EmptyStateComponent, FormFieldComponent, KpiCardComponent,
    LanguageSwitchComponent, ListSkeletonComponent, SegmentedComponent, StatusBadgeComponent, UsageMeterComponent,
  ],
  templateUrl: './style-guide.component.html',
  styleUrl: './style-guide.component.scss',
})
export class StyleGuideComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly language = inject(LanguageService);
  private toast = inject(ToastService);
  private confirmation = inject(ConfirmationService);

  protected readonly now = new Date();
  protected readonly colors = ['brand', 'primary', 'primary-light', 'accent', 'page', 'surface', 'sunken', 'line', 'control', 'ink', 'heading', 'muted'];
  protected readonly specialties = ['A', 'B', 'C'];
  protected readonly statuses = [0, 1, 2, 3, 4, 5, 6].map((status) => ({ status }));
  protected readonly visitTypes = [
    { label: 'BOOKING.CONSULTATION', value: 0 },
    { label: 'BOOKING.FOLLOWUP', value: 1 },
  ];
  protected readonly tabs = [
    { label: 'COMMON.ALL', value: 0, count: 12 },
    { label: 'APPOINTMENTS.PENDING_CONFIRMATION', value: 1, count: 3 },
    { label: 'APPOINTMENTS.ACTIVE_TAB', value: 2 },
    { label: 'APPOINTMENTS.COMPLETED_TAB', value: 3 },
  ];
  protected readonly tab = signal(0);
  protected readonly form = new FormGroup({
    name: new FormControl('', Validators.required),
    branch: new FormControl<string | null>('A'),
    type: new FormControl(0),
    day: new FormControl(new Date()),
    time: new FormControl(new Date()),
    notes: new FormControl(''),
    urgent: new FormControl(true),
  });

  constructor() {
    this.form.controls.name.markAsTouched();
  }

  protected toasts(): void {
    this.toast.show('success');
    this.toast.show('error');
  }

  protected confirm(): void {
    this.confirmation.open({ messages: ['COMMON.CONFIRM_DELETE'], confirmText: 'COMMON.DELETE', danger: true });
  }
}
