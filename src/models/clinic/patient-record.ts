import { Gender } from '@/enums/gender.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { MedicalDocument } from '@/models/clinic/medical-document';
import { Patient } from '@/models/clinic/patient';
import { ReadPrescription } from '@/models/clinic/prescription';
import { VisitRequest } from '@/models/clinic/visit-request';

export interface SpecialtyName {
  id: number;
  name: string;
  nameAr: string;
}

// A visit as the record shows it. One from another doctor has no id, because it can only be read here.
export interface RecordVisit {
  id?: number;
  fkAppointmentId: number;
  visitDate: string;
  visitType?: VisitType;
  notes?: string | null;
  prescription?: ReadPrescription | null;
  requests: VisitRequest[];
}

export type RecordDocument = Omit<MedicalDocument, 'fkPatientId'> & { fkPatientId?: number };

// The number tells the other doctors of one record apart
interface SharedEntry {
  specialty: SpecialtyName;
  doctorNumber: number;
}

// What the patient has with other doctors. Who they are is only told for the printed file.
export interface SharedRecord {
  ownSpecialty: SpecialtyName;
  // In the order of doctorNumber, which starts at 1
  doctorNames?: string[];
  visits: (RecordVisit & SharedEntry)[];
  documents: (RecordDocument & SharedEntry)[];
}

// Everything that a doctor can read about one of their patients
export interface PatientRecord {
  patient: Patient;
  visits: RecordVisit[];
  documents: RecordDocument[];
  shared: SharedRecord;
}

// A patient of another doctor with the same mobile
export interface SharedPerson {
  patientId: number;
  name: string;
  gender?: Gender;
  birthDate?: string;
  isConfirmed: boolean;
}
