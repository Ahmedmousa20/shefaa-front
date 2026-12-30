import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Skeleton } from 'primeng/skeleton';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';

const BAR_COUNT = 34;

// A number with its split in two parts. The bars show the share of each part, and stay grey without data.
@Component({
  selector: 'app-kpi-card',
  imports: [TranslatePipe, LocaleNumberPipe, Skeleton],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss',
  // title is a translation key: without this, the browser shows the key as a tooltip
  host: { '[attr.title]': 'null' },
})
export class KpiCardComponent {
  // title, firstLabel, secondLabel and unit are translation keys
  readonly title = input.required<string>();
  readonly icon = input.required<string>();
  readonly value = input<number | null>();
  readonly unit = input<string>();
  readonly firstLabel = input.required<string>();
  readonly first = input<number>(0);
  readonly secondLabel = input.required<string>();
  readonly second = input<number>(0);
  readonly loading = input(false);

  // 1 = first part, 2 = second part, 0 = no data
  protected readonly bars = computed(() => {
    const total = this.first() + this.second();
    const share = total > 0 ? Math.round((this.first() / total) * BAR_COUNT) : 0;
    return Array.from({ length: BAR_COUNT }, (_, i) => (total <= 0 || this.loading() ? 0 : i < share ? 1 : 2));
  });
}
