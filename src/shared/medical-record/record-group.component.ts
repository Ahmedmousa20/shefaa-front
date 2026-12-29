import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { VisitRequestType } from '@/enums/visit-request-type.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { isPrintable } from '@/models/clinic/prescription';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { DocumentCardComponent } from '@/shared/documents/document-card/document-card.component';
import { PrescriptionViewComponent } from '@/shared/prescription-view/prescription-view.component';
import { RecordGroup } from './record-groups';

// One visit of the medical record with everything in it, or one day of papers
@Component({
  selector: 'app-record-group',
  imports: [RouterLink, TranslatePipe, LocaleDatePipe, DocumentCardComponent, PrescriptionViewComponent],
  templateUrl: './record-group.component.html',
})
export class RecordGroupComponent {
  readonly group = input.required<RecordGroup>();
  readonly patient = input.required<{ id: number; name: string }>();

  protected readonly isPrintable = isPrintable;
  protected readonly requestType = VisitRequestType;
  protected readonly visitType = VisitType;
}
