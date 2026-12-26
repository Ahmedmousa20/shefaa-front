import { BaseCrudModel } from '@/abstracts/base-crud-model';

export class AdminDoctor extends BaseCrudModel<AdminDoctor, any> {
  override $$__service_name__$$ = 'AdminDoctorService';
  declare displayName: string;
  declare email: string;
  declare mobile: string;
  declare slug: string;
  declare fkSpecialtyId: number;
  declare specialtyName?: string;
  declare specialtyNameAr?: string;
  declare branchesCount: number;
  declare isActive: boolean;
  declare creationDate: string;
}
