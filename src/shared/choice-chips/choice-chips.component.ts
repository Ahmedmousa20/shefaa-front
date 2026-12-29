import { Component, computed, ElementRef, forwardRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

// Quick answers for a text. One can be chosen, and choosing it again clears it.
// Tab enters and leaves the group, the arrows choose inside it.
@Component({
  selector: 'app-choice-chips',
  imports: [TranslatePipe],
  templateUrl: './choice-chips.component.html',
  styleUrl: './choice-chips.component.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ChoiceChipsComponent), multi: true }],
})
export class ChoiceChipsComponent implements ControlValueAccessor {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  // Translation key that names the group
  readonly label = input.required<string>();
  readonly options = input.required<string[]>();

  protected readonly value = signal<string | null>(null);
  // A saved answer stays visible even when it isn't one of the suggestions
  protected readonly shownOptions = computed(() => {
    const value = this.value();
    return value && !this.options().includes(value) ? [value, ...this.options()] : this.options();
  });
  protected readonly focusIndex = computed(() => Math.max(0, this.shownOptions().indexOf(this.value() ?? '')));
  protected onTouched: () => void = () => {};
  private onChange: (value: string | null) => void = () => {};

  focus(): void {
    this.focusChip(this.focusIndex());
  }

  protected choose(option: string | null): void {
    this.value.set(option);
    this.onChange(option);
  }

  // The arrow keys follow the reading direction
  protected onKeydown(event: KeyboardEvent, index: number): void {
    const isRtl = getComputedStyle(this.host.nativeElement).direction === 'rtl';
    const steps: Record<string, number> = { ArrowRight: isRtl ? -1 : 1, ArrowLeft: isRtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 };
    const step = steps[event.key];
    if (!step) return;

    event.preventDefault();
    const options = this.shownOptions();
    // The first arrow chooses the chip under the focus, so that no chip is skipped
    const next = this.value() ? (index + step + options.length) % options.length : index;
    this.focusChip(next);
    this.choose(options[next]);
  }

  private focusChip(index: number): void {
    this.host.nativeElement.querySelectorAll<HTMLButtonElement>('.chip')[index]?.focus();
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
