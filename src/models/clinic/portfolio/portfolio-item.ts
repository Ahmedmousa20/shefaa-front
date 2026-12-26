import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { PortfolioItemService } from '@/services/clinic/portfolio-item.service';
import { PortfolioItemInterceptor } from '@/model-interceptors/clinic/portfolio-item.interceptor';

const { send, receive } = new PortfolioItemInterceptor();

@InterceptModel({ send, receive })
export class PortfolioItem extends BaseCrudModel<PortfolioItem, PortfolioItemService> {
  override $$__service_name__$$: string = 'PortfolioItemService';

  declare fkDoctorId: number;
  declare itemType: number;
  declare content: string;
  declare isPublished: boolean;
  declare sortOrder: number;
  declare creationDate: string;

  buildForm() {
    const { itemType, content, isPublished, sortOrder } = this;
    return {
      itemType: [itemType],
      content: [content],
      isPublished: [isPublished !== undefined ? isPublished : true],
      sortOrder: [sortOrder ?? 0],
    };
  }
}
