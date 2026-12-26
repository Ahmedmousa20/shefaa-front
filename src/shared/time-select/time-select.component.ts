import { Component, computed, forwardRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Select } from 'primeng/select';
import { LanguageService } from '@/services/shared/language.service';
import { toMinutes, toTime12 } from '@/utils/time';

const STEP = 30;

// A time from a list, written in the current language. Its value is what the API takes: "05:30 PM".
@Component({
  selector: 'app-time-select',
  imports: [Select, FormsModule],
  templateUrl: './time-select.component.html',
  styleUrl: './time-select.component.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TimeSelectComponent), multi: true }],
})
export class TimeSelectComponent implements ControlValueAccessor {
  private language = inject(LanguageService);

  // Already translated: names the list for screen readers
  readonly label = input.required<string>();

  protected readonly value = signal<string | null>(null);
  protected readonly disabled = signal(false);
  protected readonly options = computed(() => {
    const times = Array.from({ length: (24 * 60) / STEP }, (_, i) => i * STEP);
    // A time saved earlier may be off the half-hour steps
    const current = toMinutes(this.value());
    if (current !== null && !times.includes(current)) times.push(current);

    const locale = this.language.getLocale() === 'ar-EG' ? 'ar-EG-u-nu-arab' : 'en-US';
    const format = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
    return times
      .sort((a, b) => a - b)
      .map((minutes) => ({ label: format.format(minutes * 60_000), value: toTime12(minutes) }));
  });

  protected onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    const minutes = toMinutes(value);
    this.value.set(minutes === null ? null : toTime12(minutes));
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
