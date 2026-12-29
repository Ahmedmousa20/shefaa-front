import { BaseCrudModel } from '@/abstracts/base-crud-model';

// Sent and received inside Branch.workingDays
export class WorkingDay extends BaseCrudModel<WorkingDay, any, number> {
  override $$__service_name__$$ = 'WorkingDayService';
  fkBranchId!: number;
  // 0 = Saturday ... 6 = Friday
  dayOfWeek!: number;
  isActive!: boolean;
  // "HH:mm:ss"
  fromTime!: string;
  toTime!: string;

  buildForm(): any {
    return {
      dayOfWeek: [this.dayOfWeek ?? 0],
      isActive: [this.isActive ?? true],
      fromTime: [this.fromTime],
      toTime: [this.toTime],
    };
  }
}
