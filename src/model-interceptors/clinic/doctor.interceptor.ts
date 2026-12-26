import { ModelInterceptorContract } from 'cast-response';
import { Doctor } from '@/models/clinic/doctor/doctor';

export class DoctorInterceptor implements ModelInterceptorContract<Doctor> {
  receive(model: Doctor): Doctor {
    return model;
  }

  send(model: Partial<Doctor>): Partial<Doctor> {
    return model;
  }
}
