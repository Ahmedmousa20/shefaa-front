import { ModelInterceptorContract } from 'cast-response';
import { Assistant } from '@/models/clinic/assistant/assistant';

export class AssistantInterceptor implements ModelInterceptorContract<Assistant> {
  receive(model: Assistant): Assistant {
    return model;
  }

  send(model: Partial<Assistant>): Partial<Assistant> {
    return model;
  }
}
