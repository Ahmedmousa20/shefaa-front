import { ModelInterceptorContract } from 'cast-response';
import { PageSection } from '@/models/clinic/page-config/page-section';

export class PageSectionInterceptor implements ModelInterceptorContract<PageSection> {
  receive(model: PageSection): PageSection {
    return model;
  }

  send(model: Partial<PageSection>): Partial<PageSection> {
    return model;
  }
}
