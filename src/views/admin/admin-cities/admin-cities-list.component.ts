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
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { Governorate } from '@/models/clinic/lookup/governorate';
import { CityService } from '@/services/clinic/lookup/city.service';
import { AdminCity } from '@/models/admin/admin-city';
import { AdminCityFilter } from '@/models/admin/admin-filters';
import { AdminCityService } from '@/services/admin/admin-city.service';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-admin-cities-list',
  imports: [CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, Select, TranslateModule, BreedCrumbComponent],
  templateUrl: './admin-cities-list.component.html',
  styleUrl: './admin-cities-list.component.scss',
})
export class AdminCitiesListComponent extends BaseListComponent<AdminCity, LookupModalComponent, AdminCityService, AdminCityFilter> {
  dialogSize = { width: '100%', maxWidth: '560px' };
  service = inject(AdminCityService);
  filterModel = new AdminCityFilter();
  private cityService = inject(CityService);
  governorates: Governorate[] = [];

  get nameField(): 'nameAr' | 'name' {
    return this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';
  }

  override initListComponent(): void {
    this.cityService.loadGovernorates().subscribe({
      next: (governorates) => (this.governorates = governorates),
      error: () => {},
    });
  }

  governorateName(id?: number): string {
    return this.governorates.find((governorate) => governorate.id === id)?.[this.nameField] ?? '-';
  }

  override openDialog(model: AdminCity): void {
    this.openBaseDialog(LookupModalComponent as any, model, model.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE, {
      governorates: this.governorates,
    });
  }

  add(): void {
    this.openDialog(new AdminCity());
  }

  toggleActive(model: AdminCity): void {
    const changed = model.clone<AdminCity>();
    changed.isActive = !model.isActive;
    changed.update().subscribe({
      next: () => this.reloadList(),
      error: (err) =>
        this.alertsService.showErrorMessage({ messages: [getApiErrorKey(err, 'COMMON.ERROR_OCCURRED')] }),
    });
  }

  protected override getBreadcrumbKeys() { return [{ labelKey: 'ADMIN.CITIES' }]; }
}
