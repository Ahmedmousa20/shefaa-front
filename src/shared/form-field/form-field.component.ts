import { booleanAttribute, Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@/shared/validation-message/validation-message.component';

// Label, control, error and hint in one place. The control itself goes inside the tag.
@Component({
  selector: 'app-form-field',
  imports: [TranslatePipe, ValidationMessagesComponent],
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.scss',
})
export class FormFieldComponent {
  // Translation keys
  readonly label = input.required<string>();
  readonly hint = input('');
  // The id of the control, so a click on the label moves to it
  readonly for = input('');
  readonly control = input<AbstractControl | null>(null);
  readonly optional = input(false, { transform: booleanAttribute });
}
