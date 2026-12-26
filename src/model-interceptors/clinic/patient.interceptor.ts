import { ModelInterceptorContract } from 'cast-response';
import { Patient } from '@/models/clinic/patient';

export class PatientInterceptor implements ModelInterceptorContract<Patient> {
  receive(model: Patient): Patient {
    return model;
  }

  send(model: Partial<Patient>): Partial<Patient> {
    return model;
  }
}
