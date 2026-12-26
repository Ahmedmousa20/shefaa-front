import { ModelInterceptorContract } from 'cast-response';
import { Prescription } from '@/models/clinic/prescription';

export class PrescriptionInterceptor implements ModelInterceptorContract<Prescription> {
  receive(model: Prescription): Prescription {
    return model;
  }

  send(model: Partial<Prescription>): Partial<Prescription> {
    return model;
  }
}
