import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntil } from 'rxjs';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { Patient } from '@/models/clinic/patient';
import { PatientFilter } from '@/models/clinic/filters/patient-filter';
import { PatientService } from '@/services/clinic/patient.service';
import { PatientModalComponent } from './patient-modal/patient-modal.component';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

@Component({
  selector: 'app-patients-list',
  imports: [CommonModule, FormsModule, TableModule, PaginatorModule, InputTextModule, TranslateModule, BreedCrumbComponent],
  templateUrl: './patients-list.component.html',
  styleUrl: './patients-list.component.scss',
})
export class PatientsListComponent extends BaseListComponent<Patient, PatientModalComponent, PatientService, PatientFilter> {
  dialogSize = { width: '100%', maxWidth: '560px' };
  patientService = inject(PatientService);
  filterModel: PatientFilter = new PatientFilter();

  override get service() { return this.patientService; }
  override initListComponent(): void {
    // Opened from the search box in the top bar
    this.activatedRoute.queryParamMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const search = params.get('search') ?? undefined;
      if (search === this.filterModel.search) return;
      this.filterModel = { search };
      this.search();
    });
  }
  protected override getBreadcrumbKeys() { return [{ labelKey: 'SIDE_MENU.PATIENTS' }]; }

  override openDialog(model: Patient): void {
    const viewMode = model.id ? ViewModeEnum.EDIT : ViewModeEnum.CREATE;
    this.openBaseDialog(PatientModalComponent as any, model, viewMode);
  }

  addOrEditModel(patient?: Patient): void {
    this.openDialog(patient ? patient.clone<Patient>() : new Patient());
  }
}
