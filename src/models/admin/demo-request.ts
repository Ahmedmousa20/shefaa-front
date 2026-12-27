import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { ClinicType } from '@/enums/clinic-type.enum';
import { ContactTime } from '@/enums/contact-time.enum';

export class AdminDemoRequest extends BaseCrudModel<AdminDemoRequest, any> {
  override $$__service_name__$$ = 'AdminDemoRequestService';
  declare clinicType: ClinicType;
  declare name: string;
  declare mobile: string;
  declare contactTime: ContactTime;
  declare note?: string;
  declare creationDate: string;
  // Missing while nobody has called yet
  declare contactedAt?: string;
}
