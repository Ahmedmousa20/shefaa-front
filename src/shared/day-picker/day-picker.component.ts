import { booleanAttribute, Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { addDays } from '@/utils/clinic-day';

// The server accepts bookings of the clinic up to a year ahead
const MAX_DAYS = 365;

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

  // Adds a button that opens the calendar, for a day after the ones shown
  readonly otherDays = input(false, { transform: booleanAttribute });

  protected readonly name = `day-picker-${count++}`;
  protected readonly value = signal<string | null>(null);
  protected readonly disabled = signal(false);
  // The chosen day is always one of the chips
  protected readonly shownDays = computed(() => {
    const days = this.days();
    const value = this.value();
    return value && !days.includes(value) ? [...days, value].sort() : days;
  });
  protected readonly lastDay = computed(() => addDays(this.days()[0], MAX_DAYS));
  protected onTouched: () => void = () => {};
  private onChange: (value: string) => void = () => {};

  protected select(day: string): void {
    this.value.set(day);
    this.onChange(day);
  }

  // An empty day or one out of the range keeps the current choice
  protected pick(calendar: HTMLInputElement): void {
    if (calendar.value >= this.days()[0] && calendar.value <= this.lastDay()) this.select(calendar.value);
    calendar.value = '';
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
