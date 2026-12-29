import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';

export interface BarChartPoint {
  // "yyyy-MM-dd"
  date: string;
  value: number;
}

// One series over days or months. Screen readers get the same numbers as a table.
@Component({
  selector: 'app-bar-chart',
  imports: [TranslatePipe, LocaleDatePipe, LocaleNumberPipe],
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.scss',
})
export class BarChartComponent {
  // Translation keys
  readonly label = input.required<string>();
  readonly unit = input('');
  readonly points = input.required<BarChartPoint[]>();
  readonly by = input<'day' | 'month'>('day');

  protected readonly max = computed(() => Math.max(1, ...this.points().map((point) => point.value)));
}
