import { ModelInterceptorContract } from 'cast-response';
import { Visit } from '@/models/clinic/visit';

export class VisitInterceptor implements ModelInterceptorContract<Visit> {
  receive(model: Visit): Visit {
    return model;
  }

  send(model: Partial<Visit>): Partial<Visit> {
    return model;
  }
}
