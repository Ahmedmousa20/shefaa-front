import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';

// Change against the previous period: 0.25 is 25% up. Nothing shows when the value is null.
@Component({
  selector: 'app-growth-chip',
  imports: [TranslatePipe, LocaleNumberPipe],
  templateUrl: './growth-chip.component.html',
  styleUrl: './growth-chip.component.scss',
})
export class GrowthChipComponent {
  readonly value = input.required<number | null>();
  protected readonly magnitude = computed(() => Math.abs(this.value() ?? 0));
}
