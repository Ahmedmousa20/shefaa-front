import { booleanAttribute, Component, computed, ElementRef, forwardRef, inject, input, model, output, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';

export interface SegmentedOption<T = unknown> {
  // Translation key
  label: string;
  value: T;
  icon?: string;
  count?: number;
}

// One choice out of a few: filters above a list, and options in a form. It works with [(value)] and with formControlName.
@Component({
  selector: 'app-segmented',
  imports: [TranslatePipe, LocaleNumberPipe],
  templateUrl: './segmented.component.html',
  styleUrl: './segmented.component.scss',
  host: { '[class.fill]': 'fill()' },
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SegmentedComponent), multi: true }],
})
export class SegmentedComponent<T> implements ControlValueAccessor {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly options = input.required<SegmentedOption<T>[]>();
  // Translation key that names the group for screen readers
  readonly label = input.required<string>();
  // Takes the whole width, with equal options
  readonly fill = input(false, { transform: booleanAttribute });
  readonly value = model<T>();
  readonly selected = output<T>();

  protected readonly disabled = signal(false);
  protected readonly focusIndex = computed(() =>
    Math.max(0, this.options().findIndex((option) => option.value === this.value()))
  );
  protected onTouched: () => void = () => {};
  private onChange: (value: T) => void = () => {};

  protected select(value: T): void {
    if (value === this.value()) return;
    this.value.set(value);
    this.onChange(value);
    this.selected.emit(value);
  }

  // The arrow keys follow the reading direction
  protected onKeydown(event: KeyboardEvent, index: number): void {
    const isRtl = getComputedStyle(this.host.nativeElement).direction === 'rtl';
    const steps: Record<string, number> = { ArrowRight: isRtl ? -1 : 1, ArrowLeft: isRtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 };
    const step = steps[event.key];
    if (!step) return;

    event.preventDefault();
    const next = (index + step + this.options().length) % this.options().length;
    this.select(this.options()[next].value);
    this.host.nativeElement.querySelectorAll<HTMLButtonElement>('.option')[next].focus();
  }

  writeValue(value: T): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
