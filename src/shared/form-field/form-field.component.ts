import { afterNextRender, booleanAttribute, Component, computed, DoCheck, ElementRef, inject, input } from '@angular/core';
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
export class FormFieldComponent implements DoCheck {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  // Translation keys
  readonly label = input.required<string>();
  readonly hint = input('');
  // The id of the control: a click on the label moves to it, and screen readers read its error and hint
  readonly for = input('');
  readonly control = input<AbstractControl | null>(null);
  readonly optional = input(false, { transform: booleanAttribute });

  protected readonly messagesId = computed(() => (this.for() ? `${this.for()}-messages` : null));
  private field?: HTMLElement | null;

  constructor() {
    afterNextRender(() => {
      if (!this.for()) return;
      this.field = this.host.nativeElement.querySelector<HTMLElement>(`[id="${this.for()}"]`);
      this.field?.setAttribute('aria-describedby', this.messagesId()!);
      this.markInvalid();
    });
  }

  ngDoCheck(): void {
    this.markInvalid();
  }

  private markInvalid(): void {
    const control = this.control();
    if (control) this.field?.setAttribute('aria-invalid', String(control.invalid && control.touched));
  }
}
