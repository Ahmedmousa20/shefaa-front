import { booleanAttribute, Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Skeleton } from 'primeng/skeleton';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';

let count = 0;

// The free times of a day. Times go in and out as "HH:mm:ss".
@Component({
  selector: 'app-slot-picker',
  imports: [TranslatePipe, LocaleTimePipe, Skeleton],
  templateUrl: './slot-picker.component.html',
  styleUrl: './slot-picker.component.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SlotPickerComponent), multi: true }],
})
export class SlotPickerComponent implements ControlValueAccessor {
  readonly slots = input.required<string[]>();
  // Translation keys
  readonly label = input.required<string>();
  readonly emptyText = input.required<string>();
  readonly loading = input(false);
  readonly clearable = input(false, { transform: booleanAttribute });

  protected readonly placeholders = [1, 2, 3, 4, 5, 6];
  protected readonly name = `slot-picker-${count++}`;
  protected readonly value = signal<string | null>(null);
  protected onTouched: () => void = () => {};
  private onChange: (value: string | null) => void = () => {};

  // The browser sends "click" before "change", so a click on a new time still finds the old value
  protected select(slot: string): void {
    this.value.set(slot);
    this.onChange(slot);
  }

  protected clear(slot: string, event: Event): void {
    if (!this.clearable() || slot !== this.value()) return;
    (event.target as HTMLInputElement).checked = false;
    this.value.set(null);
    this.onChange(null);
  }

  writeValue(value: string | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
}
