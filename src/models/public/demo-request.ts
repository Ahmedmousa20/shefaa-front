import { ClinicType } from '@/enums/clinic-type.enum';
import { ContactTime } from '@/enums/contact-time.enum';

// The body of POST /public/demo-requests (PublicDemoRequestModel in the API)
export interface DemoRequest {
  clinicType: ClinicType;
  name: string;
  mobile: string;
  contactTime: ContactTime;
  note?: string;
}
