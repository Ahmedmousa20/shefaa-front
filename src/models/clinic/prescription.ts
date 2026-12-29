import { PrescriptionBranding } from '@/enums/prescription-branding.enum';

// Written and saved together with its visit
export class Prescription {
  id?: number;
  content!: string;
  brandingType!: PrescriptionBranding;
}
