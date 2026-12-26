import { ModelInterceptorContract } from 'cast-response';
import { Branch } from '@/models/clinic/branch';

export class BranchInterceptor implements ModelInterceptorContract<Branch> {
  receive(model: Branch): Branch {
    return model;
  }

  send(model: Partial<Branch>): Partial<Branch> {
    // The paged list returns branches without their working days, and the API replaces the saved days
    // with any list it gets: an empty list would delete them all, so it is left out
    if (!model.workingDays?.length) delete model.workingDays;
    return model;
  }
}
