import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { BaseListComponent } from '@/abstracts/base-components/base-list/base-list.component';
import { ClinicType } from '@/enums/clinic-type.enum';
import { ContactTime } from '@/enums/contact-time.enum';
import { AdminDemoRequestFilter } from '@/models/admin/admin-filters';
import { AdminDemoRequest } from '@/models/admin/demo-request';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AdminDemoRequestService } from '@/services/admin/admin-demo-request.service';
import { getApiErrorKey } from '@/utils/api-response';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';

// Requests from the form of the company pages. The team calls, then marks them.
@Component({
  selector: 'app-admin-demo-requests-list',
  imports: [FormsModule, TableModule, PaginatorModule, InputTextModule, Select, TranslateModule, LocaleDatePipe, BreedCrumbComponent],
  templateUrl: './admin-demo-requests-list.component.html',
  styleUrl: './admin-demo-requests-list.component.scss',
})
export class AdminDemoRequestsListComponent extends BaseListComponent<AdminDemoRequest, never, AdminDemoRequestService, AdminDemoRequestFilter> {
  service = inject(AdminDemoRequestService);
  filterModel = new AdminDemoRequestFilter();
  stateOptions: { label: string; value: boolean }[] = [];
  private readonly clinicTypes: Record<ClinicType, string> = { [ClinicType.Solo]: 'DEMO.SOLO', [ClinicType.AlliedHealth]: 'DEMO.ALLIED', [ClinicType.Center]: 'DEMO.CENTER' };
  private readonly times: Record<ContactTime, string> = { [ContactTime.Morning]: 'DEMO.MORNING', [ContactTime.Afternoon]: 'DEMO.AFTERNOON', [ContactTime.Evening]: 'DEMO.EVENING' };

  override initListComponent(): void {
    this.fillStates();
  }

  // The list has no dialog: everything is in the row
  override openDialog(): void {}

  clinicTypeKey(request: AdminDemoRequest): string {
    return this.clinicTypes[request.clinicType];
  }

  timeKey(request: AdminDemoRequest): string {
    return this.times[request.contactTime];
  }

  toggle(request: AdminDemoRequest): void {
    this.service.setContacted(request.id, !request.contactedAt).subscribe({
      next: () => this.reloadList(),
      error: (error) => this.alertsService.showErrorMessage({ messages: [getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')] }),
    });
  }

  protected override listenToLanguageChanges(): void {
    this.fillStates();
  }

  private fillStates(): void {
    this.stateOptions = [
      { label: this.translateService.instant('ADMIN.WAITING_CALL'), value: false },
      { label: this.translateService.instant('ADMIN.CONTACTED'), value: true },
    ];
  }

  protected override getBreadcrumbKeys() { return [{ labelKey: 'ADMIN.DEMO_REQUESTS' }]; }
}
