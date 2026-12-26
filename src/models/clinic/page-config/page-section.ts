import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { PageSectionService } from '@/services/clinic/page-section.service';
import { PageSectionInterceptor } from '@/model-interceptors/clinic/page-section.interceptor';

const { send, receive } = new PageSectionInterceptor();

@InterceptModel({ send, receive })
export class PageSection extends BaseCrudModel<PageSection, PageSectionService> {
  override $$__service_name__$$: string = 'PageSectionService';

  declare fkDoctorId: number;
  declare sectionKey: string;
  declare sortOrder: number;
  declare isEnabled: boolean;

  buildForm() {
    return {
      sectionKey: [this.sectionKey],
      sortOrder: [this.sortOrder],
      isEnabled: [this.isEnabled],
    };
  }
}
