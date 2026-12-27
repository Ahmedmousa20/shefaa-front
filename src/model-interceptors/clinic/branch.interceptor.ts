import { ModelInterceptorContract } from 'cast-response';
import { Branch } from '@/models/clinic/branch';
import { WorkingDay } from '@/models/clinic/working-day';
import { toTimeSpan } from '@/utils/time';

export class BranchInterceptor implements ModelInterceptorContract<Branch> {
  receive(model: Branch): Branch {
    return model;
  }

  send(model: Partial<Branch>): Partial<Branch> {
    // The API replaces the saved days with any list it gets: an empty one would delete them all, so it is left out
    if (!model.workingDays?.length) delete model.workingDays;
    else
      model.workingDays = model.workingDays.map(
        (day) => ({ ...day, fromTime: toTimeSpan(day.fromTime), toTime: toTimeSpan(day.toTime) }) as WorkingDay
      );
    return model;
  }
}
