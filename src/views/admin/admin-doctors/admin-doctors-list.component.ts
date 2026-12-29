import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { filter, switchMap } from 'rxjs';
import { AdminDoctorModalComponent } from './admin-doctor-modal/admin-doctor-modal.component';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { Specialty } from '@/models/clinic/lookup/specialty';
import { SpecialtyService } from '@/services/clinic/lookup/specialty.service';
import { getApiErrorKey } from '@/utils/api-response';
import { AdminDoctor } from '@/models/admin/admin-doctor';
import { AdminDoctorFilter } from '@/models/admin/admin-filters';
import { AdminDoctorService } from '@/services/admin/admin-doctor.service';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-admin-doctors-list',
  imports: [CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, Select, TranslateModule, LocaleDatePipe, BreedCrumbComponent],
  templateUrl: './admin-doctors-list.component.html',
  styleUrl: './admin-doctors-list.component.scss',
})
export class AdminDoctorsListComponent extends BaseListComponent<AdminDoctor, AdminDoctorModalComponent, AdminDoctorService, AdminDoctorFilter> {
  override dialogSize = { width: '100%', maxWidth: '720px' };
  service = inject(AdminDoctorService);
  filterModel = new AdminDoctorFilter();
  private specialtyService = inject(SpecialtyService);
  specialties: Specialty[] = [];

  get nameField(): 'nameAr' | 'name' {
    return this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';
  }

  override initListComponent(): void {
    this.specialtyService.load().subscribe({
      next: (specialties) => (this.specialties = specialties),
      error: () => {},
    });
  }

  override openDialog(model: AdminDoctor): void {
    this.openBaseDialog(AdminDoctorModalComponent as any, model, ViewModeEnum.CREATE, {
      specialties: this.specialties,
    });
  }

  add(): void {
    this.openDialog(new AdminDoctor());
  }

  toggleActive(doctor: AdminDoctor): void {
    this.confirmService
      .open({ messages: [doctor.isActive ? 'ADMIN.CONFIRM_DEACTIVATE_DOCTOR' : 'ADMIN.CONFIRM_ACTIVATE_DOCTOR'] })
      .afterClosed()
      .pipe(
        filter((answer) => answer === DIALOG_ENUM.OK),
        switchMap(() => this.service.setActive(doctor.id, !doctor.isActive))
      )
      .subscribe({
        next: () => this.reloadList(),
        error: (err) =>
          this.alertsService.showErrorMessage({ messages: [getApiErrorKey(err, 'COMMON.ERROR_OCCURRED')] }),
      });
  }

  protected override getBreadcrumbKeys() { return [{ labelKey: 'ADMIN.DOCTORS' }]; }
}
