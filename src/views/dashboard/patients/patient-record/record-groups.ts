import { MedicalDocumentType } from '@/enums/medical-document-type.enum';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { MedicalDocument } from '@/models/clinic/medical-document';
import { Visit } from '@/models/clinic/visit';
import { VisitRequest } from '@/models/clinic/visit-request';

// The kinds of papers that the record can be narrowed to
export type RecordFilter = 'all' | MedicalDocumentType;

// One visit, or one day of papers that belong to no visit
export interface RecordGroup {
  key: string;
  // yyyy-MM-dd
  date: string;
  visit?: Visit;
  showPrescription: boolean;
  requests: VisitRequest[];
  documents: MedicalDocument[];
}

const REQUEST_TYPES: Partial<Record<RecordFilter, VisitRequestType>> = {
  [MedicalDocumentType.Lab]: VisitRequestType.Lab,
  [MedicalDocumentType.Radiology]: VisitRequestType.Radiology,
};

// Newest first. Groups with nothing of the chosen kind are left out.
export function buildRecord(visits: Visit[], documents: MedicalDocument[], filter: RecordFilter): RecordGroup[] {
  const isAll = filter === 'all';
  const groups = new Map<string, RecordGroup>();

  for (const visit of visits) {
    groups.set(`visit-${visit.fkAppointmentId}`, {
      key: `visit-${visit.fkAppointmentId}`,
      date: visit.visitDate.slice(0, 10),
      visit,
      showPrescription: !!visit.prescription && (isAll || filter === MedicalDocumentType.Prescription),
      requests: visit.requests.filter(({ requestType }) => isAll || requestType === REQUEST_TYPES[filter]),
      documents: [],
    });
  }

  for (const document of documents) {
    if (!isAll && document.documentType !== filter) continue;
    // A booking can have papers before the doctor writes its visit
    const ofVisit = groups.get(`visit-${document.fkAppointmentId}`);
    const key = `day-${document.documentDate}`;
    const group = ofVisit ?? groups.get(key) ?? { key, date: document.documentDate, showPrescription: false, requests: [], documents: [] };
    group.documents.push(document);
    if (!ofVisit) groups.set(key, group);
  }

  return [...groups.values()]
    .filter((group) => isAll || group.showPrescription || group.requests.length || group.documents.length)
    .sort((a, b) => b.date.localeCompare(a.date));
}
