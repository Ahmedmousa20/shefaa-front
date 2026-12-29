import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { replaceVariables } from '@/utils/message-variables';

// Shows [Patient name] in place of {patient}
@Pipe({ name: 'messagePreview', pure: false })
export class MessagePreviewPipe implements PipeTransform {
  private translate = inject(TranslateService);

  transform(text: string | null | undefined): string {
    return replaceVariables(text ?? '', (variable) => `[${this.translate.instant(`AUTOMATION.VARIABLES.${variable}`)}]`);
  }
}
