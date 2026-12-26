import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntil } from 'rxjs';
import { SharedService } from '@/services/shared.service';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { Appointment } from '@/models/clinic/appointment';
import { AppointmentFilter } from '@/models/clinic/filters/appointment-filter';
import { AppointmentService } from '@/services/clinic/appointment.service';
import { AppointmentModalComponent } from './appointment-modal/appointment-modal.component';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-appointments-list',
  imports: [
    CommonModule, FormsModule, TableModule, PaginatorModule,
    InputTextModule, Select, TranslateModule, BreedCrumbComponent,
  ],
  templateUrl: './appointments-list.component.html',
  styleUrl: './appointments-list.component.scss',
})
export class AppointmentsListComponent extends BaseListComponent<
  Appointment, AppointmentModalComponent, AppointmentService, AppointmentFilter
> {
  dialogSize = { width: '100%', maxWidth: '720px' };
  appointmentService = inject(AppointmentService);
  private sharedService = inject(SharedService);
  filterModel: AppointmentFilter = new AppointmentFilter();

  override get service() { return this.appointmentService; }
  override initListComponent(): void {
    this.sharedService.clinicDataSaved$.pipe(takeUntil(this.destroy$)).subscribe(() => this.reloadList());
  }

  protected override getBreadcrumbKeys() {
    return [{ labelKey: 'SIDE_MENU.APPOINTMENTS' }];
  }

  override openDialog(model: Appointment): void {
    const viewMode = model.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE;
    this.openBaseDialog(AppointmentModalComponent as any, model, viewMode);
  }

  addOrEditModel(appointment?: Appointment): void {
    this.openDialog(appointment ? appointment.clone<Appointment>() : new Appointment());
  }

  getStatusClass(status: number): string {
    const classes: Record<number, string> = {
      0: 'warning', 1: 'info', 2: 'brand',
      3: 'brand', 4: 'success', 5: 'danger', 6: 'danger',
    };
    return classes[status] ?? '';
  }

  getStatusLabel(status: number): string {
    const labels: Record<number, string> = {
      0: 'APPOINTMENTS.STATUS_PENDING', 1: 'APPOINTMENTS.STATUS_CONFIRMED',
      2: 'APPOINTMENTS.STATUS_CHECKED_IN', 3: 'APPOINTMENTS.STATUS_WITH_DOCTOR',
      4: 'APPOINTMENTS.STATUS_COMPLETED', 5: 'APPOINTMENTS.STATUS_CANCELLED',
      6: 'APPOINTMENTS.STATUS_NO_SHOW',
    };
    return labels[status] ?? '';
  }
}
