import { City } from '@/models/clinic/lookup/city';

// Saved through the admin end point: the public one is read only
export class AdminCity extends City {
  override $$__service_name__$$ = 'AdminCityService';
}
