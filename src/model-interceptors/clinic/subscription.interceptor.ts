import { ModelInterceptorContract } from 'cast-response';
import { Subscription } from '@/models/clinic/subscription';

export class SubscriptionInterceptor implements ModelInterceptorContract<Subscription> {
  receive(model: Subscription): Subscription {
    return model;
  }

  send(model: Partial<Subscription>): Partial<Subscription> {
    return model;
  }
}
