import { ModelInterceptorContract } from 'cast-response';
import { PageText } from '@/models/clinic/page-config/page-text';

export class PageTextInterceptor implements ModelInterceptorContract<PageText> {
  receive(model: PageText): PageText {
    return model;
  }

  send(model: Partial<PageText>): Partial<PageText> {
    return model;
  }
}
