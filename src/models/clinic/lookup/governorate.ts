import type { City } from '@/models/clinic/lookup/city';

export interface Governorate {
  id: number;
  name: string;
  nameAr: string;
}

// A governorate with its active cities, as the city dropdowns show them
export interface GovernorateCities extends Governorate {
  cities: City[];
}
