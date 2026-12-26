import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { LookupModalComponent } from '../lookup-modal/lookup-modal.component';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { getApiErrorKey } from '@/utils/api-response';
import { AdminSpecialty } from '@/models/admin/admin-specialty';
import { AdminSpecialtyFilter } from '@/models/admin/admin-filters';
import { AdminSpecialtyService } from '@/services/admin/admin-specialty.service';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-admin-specialties-list',
  imports: [CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, Select, TranslateModule, BreedCrumbComponent],
  templateUrl: './admin-specialties-list.component.html',
  styleUrl: './admin-specialties-list.component.scss',
})
export class AdminSpecialtiesListComponent extends BaseListComponent<AdminSpecialty, LookupModalComponent, AdminSpecialtyService, AdminSpecialtyFilter> {
  dialogSize = { width: '100%', maxWidth: '560px' };
  service = inject(AdminSpecialtyService);
  filterModel = new AdminSpecialtyFilter();

  override initListComponent(): void {}

  override openDialog(model: AdminSpecialty): void {
    this.openBaseDialog(LookupModalComponent as any, model, model.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE);
  }

  add(): void {
    this.openDialog(new AdminSpecialty());
  }

  toggleActive(model: AdminSpecialty): void {
    const changed = model.clone<AdminSpecialty>();
    changed.isActive = !model.isActive;
    changed.update().subscribe({
      next: () => this.reloadList(),
      error: (err) =>
        this.alertsService.showErrorMessage({ messages: [getApiErrorKey(err, 'COMMON.ERROR_OCCURRED')] }),
    });
  }

  protected override getBreadcrumbKeys() { return [{ labelKey: 'ADMIN.SPECIALTIES' }]; }
}
