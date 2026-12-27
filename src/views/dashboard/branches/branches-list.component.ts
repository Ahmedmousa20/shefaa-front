import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { Branch } from '@/models/clinic/branch';
import { BranchFilter } from '@/models/clinic/filters/branch-filter';
import { BranchService } from '@/services/clinic/branch.service';
import { BranchModalComponent } from './branch-modal/branch-modal.component';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-branches-list',
  imports: [CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, TranslateModule, BreedCrumbComponent],
  templateUrl: './branches-list.component.html',
  styleUrl: './branches-list.component.scss',
})
export class BranchesListComponent extends BaseListComponent<Branch, BranchModalComponent, BranchService, BranchFilter> {
  override dialogSize = { width: '100%', maxWidth: '640px' };
  branchService = inject(BranchService);
  filterModel: BranchFilter = new BranchFilter();

  override get service() { return this.branchService; }
  override initListComponent(): void {}
  protected override getBreadcrumbKeys() { return [{ labelKey: 'SIDE_MENU.BRANCHES' }]; }

  override openDialog(model: Branch): void {
    this.openBaseDialog(BranchModalComponent as any, model, model.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE);
  }

  addOrEditModel(branch?: Branch): void {
    this.openDialog(branch ? branch.clone<Branch>() : new Branch());
  }
}
