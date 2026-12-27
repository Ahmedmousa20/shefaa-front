import { Component, computed, model } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { addDays, clinicToday } from '@/utils/clinic-day';

// One day ("yyyy-MM-dd") with arrows to the days around it. The middle button opens the calendar of the browser.
@Component({
  selector: 'app-day-stepper',
  imports: [TranslatePipe, LocaleDatePipe],
  templateUrl: './day-stepper.component.html',
  styleUrl: './day-stepper.component.scss',
})
export class DayStepperComponent {
  readonly day = model.required<string>();

  protected readonly nearName = computed(() => {
    const today = clinicToday();
    const names: Record<string, string> = {
      [addDays(today, -1)]: 'COMMON.YESTERDAY',
      [today]: 'COMMON.TODAY',
      [addDays(today, 1)]: 'COMMON.TOMORROW',
    };
    return names[this.day()];
  });

  protected step(count: number): void {
    this.day.set(addDays(this.day(), count));
  }

  // Clearing the calendar goes back to today
  protected pick(value: string): void {
    this.day.set(value || clinicToday());
  }
}
