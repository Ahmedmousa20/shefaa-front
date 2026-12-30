import { RecordDocument, RecordVisit, SpecialtyName } from '@/models/clinic/patient-record';

// What the QR code of a patient opens
export interface PublicPatientRecord {
  patientName: string;
  // The doctor who printed the code first
  doctors: PublicRecordDoctor[];
}

export interface PublicRecordDoctor {
  id: number;
  name: string;
  specialty: SpecialtyName;
  visits: RecordVisit[];
  documents: RecordDocument[];
}
