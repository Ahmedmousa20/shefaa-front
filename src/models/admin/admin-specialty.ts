import { Specialty } from '@/models/clinic/lookup/specialty';

// Saved through the admin end point: the public one is read only
export class AdminSpecialty extends Specialty {
  override $$__service_name__$$ = 'AdminSpecialtyService';
}
