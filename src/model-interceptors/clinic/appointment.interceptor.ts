import { ModelInterceptorContract } from 'cast-response';
import { Appointment } from '@/models/clinic/appointment';

export class AppointmentInterceptor implements ModelInterceptorContract<Appointment> {
  receive(model: Appointment): Appointment {
    return model;
  }

  send(model: Partial<Appointment>): Partial<Appointment> {
    return model;
  }
}
