import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { VisitType } from '@/enums/visit-type.enum';

// What a charge or a payment is for: the title that was written, or the type of the visit.
// Impure, so the name of a visit changes together with the language.
@Pipe({ name: 'chargeName', pure: false })
export class ChargeNamePipe implements PipeTransform {
  private translate = inject(TranslateService);

  transform(item: { title?: string; visitType?: VisitType }): string {
    if (item.title) return item.title;
    return this.translate.instant(item.visitType === VisitType.FollowUp ? 'APPOINTMENTS.FOLLOWUP' : 'APPOINTMENTS.CONSULTATION');
  }
}
