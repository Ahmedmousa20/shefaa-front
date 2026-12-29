import { Gender } from '@/enums/gender.enum';

export class PatientFilter {
  // Part of the name, the mobile number or the code
  search?: string;
  gender?: Gender;
  hasChronicDisease?: boolean;
}
