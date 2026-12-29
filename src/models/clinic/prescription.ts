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

// There is something to print. A photo is of a paper that the patient already has.
export function isPrintable({ prescription, requests }: { prescription?: ReadPrescription | null; requests: unknown[] }): boolean {
  return !!prescription?.items.length || !!prescription?.content || !!requests.length;
}

// Written and saved together with its visit
export class Prescription {
  id?: number;
  // The text of a prescription from before the items. It can only be read.
  content?: string | null;
  items!: PrescriptionItem[];
  // The files of a prescription written on paper
  photos!: string[];
  brandingType!: PrescriptionBranding;
  // Changes made after the end of the visit
  changesCount?: number;
}

// What there is to read in a prescription
export type ReadPrescription = Omit<Prescription, 'brandingType'>;

// How a prescription was before one of its changes
export interface PrescriptionChange {
  changedAt: string;
  items: PrescriptionItem[];
  photos: string[];
}
