import { ModelInterceptorContract } from 'cast-response';
import { Referral } from '@/models/clinic/referral/referral';

export class ReferralInterceptor implements ModelInterceptorContract<Referral> {
  receive(model: Referral): Referral {
    return model;
  }

  send(model: Partial<Referral>): Partial<Referral> {
    return model;
  }
}
