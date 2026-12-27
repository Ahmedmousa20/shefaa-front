import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PaginatorModule } from 'primeng/paginator';
import { takeUntil } from 'rxjs';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { Gender } from '@/enums/gender.enum';
import { PatientFilter } from '@/models/clinic/filters/patient-filter';
import { Patient } from '@/models/clinic/patient';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { PatientService } from '@/services/clinic/patient.service';
import { SharedService } from '@/services/shared.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { SearchBoxComponent } from '@/shared/search-box/search-box.component';
import { SegmentedComponent, SegmentedOption } from '@/shared/segmented/segmented.component';
import { PatientModalComponent } from './patient-modal/patient-modal.component';

type PatientGroup = 'all' | 'chronic' | 'female' | 'male';

const GROUP_FILTERS: Record<PatientGroup, PatientFilter> = {
  all: {},
  chronic: { hasChronicDisease: true },
  female: { gender: Gender.Female },
  male: { gender: Gender.Male },
};

@Component({
  selector: 'app-patients-list',
  imports: [
    RouterLink, TranslatePipe, PaginatorModule, LocaleDatePipe, LocaleNumberPipe,
    EmptyStateComponent, SearchBoxComponent, SegmentedComponent,
  ],
  templateUrl: './patients-list.component.html',
  styleUrl: './patients-list.component.scss',
})
export class PatientsListComponent extends BaseListComponent<Patient, PatientModalComponent, PatientService, PatientFilter> {
  override service = inject(PatientService);
  protected dialogs = inject(ClinicDialogsService);
  private sharedService = inject(SharedService);

  override filterModel = new PatientFilter();
  protected readonly text = signal('');
  protected readonly group = signal<PatientGroup>('all');
  // Everyone in the clinic, whatever the filters show
  protected readonly total = signal<number | null>(null);

  protected readonly groups: SegmentedOption<PatientGroup>[] = [
    { label: 'COMMON.ALL', value: 'all' },
    { label: 'PATIENTS.CHRONIC_CASES', value: 'chronic' },
    { label: 'COMMON.FEMALE', value: 'female' },
    { label: 'COMMON.MALE', value: 'male' },
  ];

  override initListComponent(): void {
    if (!this.listLoadFailed) this.total.set(this.paginationInfo.totalItems);
    this.sharedService.clinicDataSaved$.pipe(takeUntil(this.destroy$)).subscribe(() => this.reloadList());

    // Opened from the search box in the top bar
    this.activatedRoute.queryParamMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const search = params.get('search') ?? '';
      if (search === this.text()) return;
      this.text.set(search);
      this.applyFilters();
    });
  }

  override openDialog(model: Patient): void {
    this.dialogs.editPatient(model);
  }

  override handleLoadListSuccess(response: PaginatedList<Patient>): void {
    super.handleLoadListSuccess(response);
    if (!this.isFiltered) this.total.set(this.paginationInfo.totalItems);
  }

  protected get isFiltered(): boolean {
    return !!this.text() || this.group() !== 'all';
  }

  protected applyFilters(): void {
    this.filterModel = { ...GROUP_FILTERS[this.group()], search: this.text() };
    this.search();
  }
}
