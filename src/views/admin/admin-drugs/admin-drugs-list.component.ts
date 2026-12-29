import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { finalize, Observable } from 'rxjs';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { AdminDrugFilter } from '@/models/admin/admin-filters';
import { DrugCatalogStatus, DrugImport } from '@/models/admin/drug-import';
import { Drug } from '@/models/clinic/drug';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { AdminDrugService } from '@/services/admin/admin-drug.service';
import { getApiErrorKey } from '@/utils/api-response';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

// The drug list that all the clinics share. It has no form: a file or the online source updates it.
@Component({
  selector: 'app-admin-drugs-list',
  imports: [
    CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, Select, TranslateModule,
    LocaleDatePipe, LocaleNumberPipe, BreedCrumbComponent,
  ],
  templateUrl: './admin-drugs-list.component.html',
  styleUrl: './admin-drugs-list.component.scss',
})
export class AdminDrugsListComponent extends BaseListComponent<Drug, never, AdminDrugService, AdminDrugFilter> {
  service = inject(AdminDrugService);
  filterModel = new AdminDrugFilter();

  protected readonly status = signal<DrugCatalogStatus>({});
  protected readonly result = signal<DrugImport | null>(null);
  protected readonly importing = signal(false);

  override initListComponent(): void {
    this.loadStatus();
  }

  override openDialog(): void {}

  protected chooseFile(input: HTMLInputElement): void {
    const file = input.files?.[0];
    // So that the same file can be chosen again after it is corrected
    input.value = '';
    if (file) this.import(this.service.importFile(file));
  }

  protected updateFromSource(): void {
    this.import(this.service.importFromSource());
  }

  protected toggleActive(drug: Drug): void {
    this.service.setActive(drug.id, !drug.isActive).subscribe({
      next: () => this.reloadList(),
      error: (error) => this.showError(error),
    });
  }

  private import(request: Observable<DrugImport>): void {
    this.importing.set(true);
    this.result.set(null);
    request.pipe(finalize(() => this.importing.set(false))).subscribe({
      next: (result) => {
        this.result.set(result);
        this.loadStatus();
        this.reloadList();
      },
      error: (error) => this.showError(error),
    });
  }

  private loadStatus(): void {
    // The list works without it
    this.service.getStatus().subscribe({ next: (status) => this.status.set(status), error: () => {} });
  }

  private showError(error: unknown): void {
    this.alertsService.showErrorMessage({ messages: [getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')] });
  }

  protected override getBreadcrumbKeys() { return [{ labelKey: 'ADMIN.DRUGS' }]; }
}
