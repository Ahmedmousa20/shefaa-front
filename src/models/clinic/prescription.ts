import { DrugForm } from '@/enums/drug-form.enum';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';

export interface PrescriptionItem {
  // Null for a name that the doctor typed. Saving adds it to the doctor's own drugs.
  fkDrugId?: number | null;
  drugName: string;
  dose?: string | null;
  frequency?: string | null;
  timing?: string | null;
  duration?: string | null;
  // The line the patient reads
  instructions?: string | null;
  notes?: string | null;
  // Decides the doses that the form suggests
  form?: DrugForm;
}

// Written and saved together with its visit
export class Prescription {
  id?: number;
  // The text of a prescription from before the items. It can only be read.
  content?: string | null;
  items!: PrescriptionItem[];
  brandingType!: PrescriptionBranding;
}
