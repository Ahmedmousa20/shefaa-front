import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { DrugForm } from '@/enums/drug-form.enum';

export class Drug extends BaseCrudModel<Drug, any, number> {
  override $$__service_name__$$ = 'AdminDrugService';
  // Missing for the list that all the clinics share
  declare fkDoctorId?: number;
  declare tradeNameEn?: string;
  declare tradeNameAr?: string;
  declare genericName?: string;
  declare form: DrugForm;
  declare strength?: string;
  declare manufacturer?: string;
  declare isActive: boolean;
}
