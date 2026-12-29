import { Injectable } from '@angular/core';
import { BaseCrudService } from '@/abstracts/base-crud-service';
import { WorkingDay } from '@/models/clinic/working-day';

@Injectable({ providedIn: 'root' })
export class WorkingDayService extends BaseCrudService<WorkingDay> {
  override serviceName = 'WorkingDayService';

  override getUrlSegment(): string {
    return this.urlService.URLS.WORKING_DAYS;
  }
}
