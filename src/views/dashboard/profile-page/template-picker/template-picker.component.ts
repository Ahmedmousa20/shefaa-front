import { Component, model } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PAGE_TEMPLATES } from '@/constants/page-templates';
import { EditorCardComponent } from '../editor-card/editor-card.component';

@Component({
  selector: 'app-template-picker',
  imports: [TranslatePipe, EditorCardComponent],
  templateUrl: './template-picker.component.html',
  styleUrl: './template-picker.component.scss',
})
export class TemplatePickerComponent {
  readonly value = model.required<number>();
  protected readonly templates = PAGE_TEMPLATES;
}
