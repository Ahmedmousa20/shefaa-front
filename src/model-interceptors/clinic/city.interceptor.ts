import { ModelInterceptorContract } from 'cast-response';
import { City } from '@/models/clinic/lookup/city';

export class CityInterceptor implements ModelInterceptorContract<City> {
  receive(model: City): City {
    return model;
  }

  send(model: Partial<City>): Partial<City> {
    return model;
  }
}
