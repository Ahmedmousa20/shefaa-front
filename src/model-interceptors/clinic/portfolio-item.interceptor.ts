import { ModelInterceptorContract } from 'cast-response';
import { PortfolioItem } from '@/models/clinic/portfolio/portfolio-item';

export class PortfolioItemInterceptor implements ModelInterceptorContract<PortfolioItem> {
  receive(model: PortfolioItem): PortfolioItem {
    return model;
  }

  send(model: Partial<PortfolioItem>): Partial<PortfolioItem> {
    return model;
  }
}
