import { MedicalDocumentType } from '@/enums/medical-document-type.enum';

// A paper that a patient brought, such as a lab result or a scan
export interface MedicalDocument {
  id: number;
  fkPatientId: number;
  // The booking it belongs to, if any
  fkAppointmentId?: number | null;
  documentType: MedicalDocumentType;
  title: string;
  // yyyy-MM-dd
  documentDate: string;
  notes?: string | null;
  files: string[];
  // Empty when the doctor added it
  assistantName?: string;
}

export type SaveMedicalDocument = Omit<MedicalDocument, 'id' | 'assistantName'>;

// What the document form starts with
export interface DocumentFormData {
  patient: { id: number; name: string };
  appointmentId?: number;
  // The document to correct. Empty for a new one.
  document?: MedicalDocument;
}

export const DOCUMENT_TYPES = [
  { value: MedicalDocumentType.Prescription, label: 'DOCUMENT.PRESCRIPTION', icon: 'pi-file-edit' },
  { value: MedicalDocumentType.Lab, label: 'DOCUMENT.LAB', icon: 'pi-chart-bar' },
  { value: MedicalDocumentType.Radiology, label: 'DOCUMENT.RADIOLOGY', icon: 'pi-image' },
  { value: MedicalDocumentType.Report, label: 'DOCUMENT.REPORT', icon: 'pi-file' },
  { value: MedicalDocumentType.Other, label: 'DOCUMENT.OTHER', icon: 'pi-folder' },
];
