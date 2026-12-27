import { Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';

let count = 0;

// One day out of a few, as chips. The value is "yyyy-MM-dd".
@Component({
  selector: 'app-day-picker',
  imports: [TranslatePipe, LocaleDatePipe],
  templateUrl: './day-picker.component.html',
  styleUrl: './day-picker.component.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DayPickerComponent), multi: true }],
})
export class DayPickerComponent implements ControlValueAccessor {
  readonly days = input.required<string[]>();
  // Translation key that names the group for screen readers
  readonly label = input.required<string>();

  protected readonly name = `day-picker-${count++}`;
  protected readonly value = signal<string | null>(null);
  protected readonly disabled = signal(false);
  protected onTouched: () => void = () => {};
  private onChange: (value: string) => void = () => {};

  protected select(day: string): void {
    this.value.set(day);
    this.onChange(day);
  }

  writeValue(value: string | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
