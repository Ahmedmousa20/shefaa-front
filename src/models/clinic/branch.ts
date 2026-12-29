import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { workingDaysForm } from '@/shared/working-hours/working-hours.component';
import { notBlank } from '@/utils/validators';
import { InterceptModel } from 'cast-response';
import { BranchInterceptor } from '@/model-interceptors/clinic/branch.interceptor';
import type { WorkingDay } from '@/models/clinic/working-day';

const { send, receive } = new BranchInterceptor();

@InterceptModel({ send, receive })
export class Branch extends BaseCrudModel<Branch, any, number> {
  override $$__service_name__$$ = 'BranchService';
  fkDoctorId!: number;
  name!: string;
  nameAr?: string;
  fkCityId?: number | null;
  address?: string;
  isActive!: boolean;
  consultationFee!: number;
  followupFee!: number;
  // Minutes
  consultationDuration!: number;
  followupDuration!: number;
  creationDate!: string;
  workingDays?: WorkingDay[];
  // joined / computed
  cityName?: string;
  cityNameAr?: string;
  todayBookingsCount?: number;

  buildForm(): any {
    return {
      name: [this.name, [Validators.required, notBlank, Validators.maxLength(200)]],
      fkCityId: [this.fkCityId ?? null],
      address: [this.address, [Validators.maxLength(500)]],
      isActive: [this.isActive ?? true],
      consultationFee: [this.consultationFee ?? null, [Validators.required, Validators.min(0), Validators.max(1_000_000)]],
      followupFee: [this.followupFee ?? null, [Validators.required, Validators.min(0), Validators.max(1_000_000)]],
      consultationDuration: [this.consultationDuration ?? 20, [Validators.required, Validators.min(5), Validators.max(240)]],
      followupDuration: [this.followupDuration ?? 20, [Validators.required, Validators.min(5), Validators.max(240)]],
      workingDays: workingDaysForm(this.workingDays),
    };
  }
}
