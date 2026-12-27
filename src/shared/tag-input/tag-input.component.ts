import { Component, ElementRef, forwardRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';

// A list of short texts: type one, then press Enter or the plus button
@Component({
  selector: 'app-tag-input',
  imports: [TranslatePipe, InputText],
  templateUrl: './tag-input.component.html',
  styleUrl: './tag-input.component.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TagInputComponent), multi: true }],
})
export class TagInputComponent implements ControlValueAccessor {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly inputId = input.required<string>();
  // Translation key
  readonly placeholder = input('');
  readonly maxItems = input(30);
  readonly maxLength = input(200);

  protected readonly tags = signal<string[]>([]);
  protected readonly disabled = signal(false);
  protected onTouched: () => void = () => {};
  private onChange: (value: string[]) => void = () => {};

  protected add(field: HTMLInputElement): void {
    const text = field.value.trim();
    field.value = '';
    if (!text || this.tags().includes(text) || this.tags().length >= this.maxItems()) return;
    this.update([...this.tags(), text]);
  }

  // Enter adds the text and must not send the form around it
  protected onEnter(event: Event, field: HTMLInputElement): void {
    event.preventDefault();
    this.add(field);
  }

  protected remove(tag: string): void {
    this.update(this.tags().filter((other) => other !== tag));
    this.host.nativeElement.querySelector('input')?.focus();
  }

  writeValue(value: string[] | null): void {
    this.tags.set(value ?? []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  private update(tags: string[]): void {
    this.tags.set(tags);
    this.onChange(tags);
  }
}
