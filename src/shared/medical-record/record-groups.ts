import { MedicalDocumentType } from '@/enums/medical-document-type.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { PatientRecord, RecordDocument, RecordVisit, SpecialtyName } from '@/models/clinic/patient-record';
import { VisitRequest } from '@/models/clinic/visit-request';

// The kinds of papers that the record can be narrowed to
export type RecordFilter = 'all' | MedicalDocumentType;

export const RECORD_FILTERS: { label: string; value: RecordFilter }[] = [
  { label: 'COMMON.ALL', value: 'all' },
  { label: 'RECORD.PRESCRIPTIONS', value: MedicalDocumentType.Prescription },
  { label: 'RECORD.LABS', value: MedicalDocumentType.Lab },
  { label: 'RECORD.RADIOLOGY', value: MedicalDocumentType.Radiology },
];

// Whose part of the record a group is, and how it can be used
export interface RecordSource {
  key: string;
  // Off where the record can only be read
  canEdit: boolean;
  // Marks a group that another doctor wrote, for a doctor who must not see the name
  isOtherDoctor: boolean;
  // The end points that keep the files
  photosPath: string;
  documentsPath: string;
}

// One visit, or one day of papers that belong to no visit
export interface RecordGroup {
  key: string;
  // yyyy-MM-dd
  date: string;
  source: RecordSource;
  // Which of the other doctors wrote it
  doctorNumber?: number;
  visit?: RecordVisit;
  showNotes: boolean;
  showPrescription: boolean;
  requests: VisitRequest[];
  documents: RecordDocument[];
}

type Numbered = { doctorNumber?: number };

export interface RecordSection {
  specialty: SpecialtyName;
  groups: RecordGroup[];
}

const OWN_SOURCE: RecordSource = {
  key: 'own', canEdit: true, isOtherDoctor: false, photosPath: 'prescriptions/photos', documentsPath: 'medical-documents/files',
};
const REQUEST_TYPES: Partial<Record<RecordFilter, VisitRequestType>> = {
  [MedicalDocumentType.Lab]: VisitRequestType.Lab,
  [MedicalDocumentType.Radiology]: VisitRequestType.Radiology,
};

// The record by specialty: the doctor's own specialty first, even when it is empty, then the one with the newest entry
export function buildSections({ patient, visits, documents, shared }: PatientRecord, filter: RecordFilter): RecordSection[] {
  const path = `patients/${patient.id}/shared-record`;
  const source: RecordSource = {
    key: 'other', canEdit: false, isOtherDoctor: true, photosPath: `${path}/photos`, documentsPath: `${path}/documents`,
  };
  const specialties = new Map([...shared.visits, ...shared.documents].map(({ specialty }) => [specialty.id, specialty]));
  const own = shared.ownSpecialty;
  const sharedGroups = (id: number) => buildGroups(
    shared.visits.filter(({ specialty }) => specialty.id === id), shared.documents.filter(({ specialty }) => specialty.id === id), filter, source
  );

  const others = [...specialties.values()]
    .filter(({ id }) => id !== own.id)
    .map((specialty) => ({ specialty, groups: sharedGroups(specialty.id) }))
    .filter(({ groups }) => groups.length)
    .sort((a, b) => newestFirst(a.groups[0], b.groups[0]));
  return [{ specialty: own, groups: [...buildGroups(visits, documents, filter, OWN_SOURCE), ...sharedGroups(own.id)].sort(newestFirst) }, ...others];
}

// Newest first. Groups with nothing of the chosen kind are left out.
export function buildGroups(visits: (RecordVisit & Numbered)[], documents: (RecordDocument & Numbered)[], filter: RecordFilter, source: RecordSource): RecordGroup[] {
  const isAll = filter === 'all';
  const groups = new Map<string, RecordGroup>();
  const empty = { source, showNotes: false, showPrescription: false, requests: [], documents: [] };

  for (const visit of visits) {
    const key = `${source.key}-visit-${visit.fkAppointmentId}`;
    groups.set(key, {
      ...empty,
      key,
      date: visit.visitDate.slice(0, 10),
      doctorNumber: visit.doctorNumber,
      visit,
      showNotes: !!visit.notes && isAll,
      showPrescription: !!visit.prescription && (isAll || filter === MedicalDocumentType.Prescription),
      requests: visit.requests.filter(({ requestType }) => isAll || requestType === REQUEST_TYPES[filter]),
      documents: [],
    });
  }

  for (const document of documents) {
    if (!isAll && document.documentType !== filter) continue;
    const dayKey = `${source.key}${document.doctorNumber ?? ''}-day-${document.documentDate}`;
    // A booking can have papers before the doctor writes its visit
    const group = groups.get(`${source.key}-visit-${document.fkAppointmentId}`)
      ?? groups.get(dayKey)
      ?? { ...empty, key: dayKey, date: document.documentDate, doctorNumber: document.doctorNumber, documents: [] };
    group.documents.push(document);
    groups.set(group.key, group);
  }

  return [...groups.values()]
    .filter((group) => isAll || group.showPrescription || group.requests.length || group.documents.length)
    .sort(newestFirst);
}

function newestFirst(a: RecordGroup, b: RecordGroup): number {
  return b.date.localeCompare(a.date);
}
