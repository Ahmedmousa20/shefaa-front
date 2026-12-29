import { VisitRequestType } from '@/enums/visit-request-type.enum';

// A lab test or a scan that the doctor asked for
export interface VisitRequest {
  requestType: VisitRequestType;
  name: string;
}
