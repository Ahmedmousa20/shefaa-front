import { ModelInterceptorContract } from 'cast-response';
import { Specialty } from '@/models/clinic/lookup/specialty';

export class SpecialtyInterceptor implements ModelInterceptorContract<Specialty> {
  receive(model: Specialty): Specialty {
    return model;
  }

  send(model: Partial<Specialty>): Partial<Specialty> {
    return model;
  }
}
