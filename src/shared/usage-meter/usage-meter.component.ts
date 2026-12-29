import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';

// How much of a plan limit is used
@Component({
  selector: 'app-usage-meter',
  imports: [TranslatePipe, LocaleNumberPipe],
  templateUrl: './usage-meter.component.html',
  styleUrl: './usage-meter.component.scss',
})
export class UsageMeterComponent {
  readonly label = input.required<string>();
  readonly used = input.required<number>();
  readonly limit = input.required<number | null | undefined>();

  protected readonly ratio = computed(() => {
    const limit = this.limit();
    return limit ? Math.min(1, this.used() / limit) : 0;
  });
}
