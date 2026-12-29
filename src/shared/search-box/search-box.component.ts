import { Component, effect, input, model } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, map } from 'rxjs';

// Search field above a list. The value changes shortly after the typing stops.
@Component({
  selector: 'app-search-box',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './search-box.component.html',
  styleUrl: './search-box.component.scss',
})
export class SearchBoxComponent {
  // Translation key: the placeholder and the name for screen readers
  readonly label = input.required<string>();
  readonly value = model('');

  protected readonly text = new FormControl('', { nonNullable: true });

  constructor() {
    this.text.valueChanges
      .pipe(
        debounceTime(300),
        map((value) => value.trim()),
        takeUntilDestroyed()
      )
      .subscribe((value) => this.value.set(value));

    // Set from outside, such as the search in the address
    effect(() => {
      const value = this.value();
      if (value !== this.text.value.trim()) this.text.setValue(value, { emitEvent: false });
    });
  }

  protected clear(box: HTMLInputElement): void {
    this.text.setValue('', { emitEvent: false });
    this.value.set('');
    box.focus();
  }
}
