import { Component, input } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Checkbox } from 'primeng/checkbox';
import { WEEK_DAYS } from '@/constants/week-days';
import { WorkingDay } from '@/models/clinic/working-day';
import { TimeSelectComponent } from '@/shared/time-select/time-select.component';
import { workingHours } from '@/utils/validators';

const FRIDAY = 6;

// One row for each day of the week. Without saved days, every day but Friday is open from 5 to 10 PM.
export function workingDaysForm(saved: Pick<WorkingDay, 'dayOfWeek' | 'isActive' | 'fromTime' | 'toTime'>[] = []) {
  return new FormArray(
    WEEK_DAYS.map((_, dayOfWeek) => {
      const day = saved.find((item) => item.dayOfWeek === dayOfWeek);
      return new FormGroup(
        {
          dayOfWeek: new FormControl(dayOfWeek, { nonNullable: true }),
          isActive: new FormControl(day?.isActive ?? (!saved.length && dayOfWeek !== FRIDAY), { nonNullable: true }),
          fromTime: new FormControl(day?.fromTime ?? '05:00 PM', { nonNullable: true }),
          toTime: new FormControl(day?.toTime ?? '10:00 PM', { nonNullable: true }),
        },
        workingHours
      );
    })
  );
}

@Component({
  selector: 'app-working-hours',
  imports: [ReactiveFormsModule, TranslatePipe, Checkbox, TimeSelectComponent],
  templateUrl: './working-hours.component.html',
})
export class WorkingHoursComponent {
  readonly days = input.required<ReturnType<typeof workingDaysForm>>();
  protected readonly names = WEEK_DAYS;
}
