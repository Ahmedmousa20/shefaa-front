import { Component, computed, DestroyRef, effect, ElementRef, inject, input, OnInit, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Checkbox } from 'primeng/checkbox';
import { InputText } from 'primeng/inputtext';
import { catchError, combineLatest, filter, finalize, map, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { AppointmentStatus } from '@/enums/appointment-status.enum';
import { VisitType } from '@/enums/visit-type.enum';
import { PublicBookingResult } from '@/models/public/public-booking';
import { PublicBranch, PublicDoctorProfile } from '@/models/public/public-doctor-profile';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { LocaleTimePipe } from '@/pipes/locale-time.pipe';
import { PublicService } from '@/services/clinic/public.service';
import { DayPickerComponent } from '@/shared/day-picker/day-picker.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { HumanCheckComponent } from '@/shared/human-check/human-check.component';
import { SlotPickerComponent } from '@/shared/slot-picker/slot-picker.component';
import { getApiErrorKey } from '@/utils/api-response';
import { addDays, clinicToday } from '@/utils/clinic-day';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { mobileNumber, notBlank } from '@/utils/validators';

// Errors that mean "choose another time"
const TIME_ERRORS = /^BOOKING\.(SLOT_TAKEN|DAY_FULL|DAY_CLOSED|OUTSIDE_HOURS|DATE_NOT_ALLOWED)$/;

// A patient books in two steps, without an account
@Component({
  selector: 'app-page-booking',
  imports: [Checkbox, ReactiveFormsModule, TranslatePipe, LocaleDatePipe, LocaleNumberPipe, LocaleTimePipe, InputText, DayPickerComponent, FormFieldComponent, HumanCheckComponent, SlotPickerComponent],
  templateUrl: './page-booking.component.html',
  styleUrl: './page-booking.component.scss',
})
export class PageBookingComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private publicService = inject(PublicService);

  readonly doctor = input.required<PublicDoctorProfile>();
  readonly slug = input.required<string>();
  // In the page editor: everything works but the last button
  readonly preview = input(false);
  // The branch chosen in the clinics section
  readonly chosenBranchId = input<number | null>(null);

  readonly time = new FormGroup({
    branchId: new FormControl(0, { nonNullable: true }),
    visitType: new FormControl(VisitType.Consultation, { nonNullable: true }),
    appointmentDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    timeSlot: new FormControl<string | null>(null),
  });
  readonly patient = new FormGroup({
    patientName: new FormControl('', { nonNullable: true, validators: [Validators.required, notBlank, Validators.minLength(2), Validators.maxLength(200)] }),
    patientMobile: new FormControl('', { nonNullable: true, validators: [Validators.required, mobileNumber] }),
    whatsappOptIn: new FormControl(false, { nonNullable: true }),
  });

  protected readonly visitTypes = VisitType;
  protected readonly step = signal<1 | 2>(1);
  protected readonly slots = signal<string[]>([]);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly sending = signal(false);
  protected readonly errorKey = signal('');
  protected readonly result = signal<(PublicBookingResult & { branchName: string }) | null>(null);

  private value = toSignal(this.time.valueChanges.pipe(map(() => this.time.getRawValue())), { initialValue: this.time.getRawValue() });
  protected readonly branch = computed<PublicBranch | undefined>(() => {
    const { branches } = this.doctor();
    return branches.find((item) => item.id === this.value().branchId) ?? branches[0];
  });
  protected readonly fee = computed(() => (this.value().visitType === VisitType.FollowUp ? this.branch()?.followupFee : this.branch()?.consultationFee));
  // The open days of the branch up to the last one patients can book
  protected readonly days = computed(() => {
    const open = new Set(this.branch()?.workingDays.filter((day) => day.isActive).map((day) => day.dayOfWeek));
    const today = clinicToday();
    return Array.from({ length: this.doctor().bookingWindowDays + 1 }, (_, index) => addDays(today, index)).filter((day) =>
      // The API counts from Saturday, JavaScript from Sunday
      open.has((new Date(`${day}T12:00:00Z`).getUTCDay() + 1) % 7)
    );
  });
  private reload$ = new Subject<void>();
  // Until the patient picks a day, a full day gives way to the next one
  private dayIsChosen = false;

  constructor() {
    effect(() => {
      const id = this.chosenBranchId() ?? this.doctor().branches[0]?.id;
      untracked(() => {
        if (id && id !== this.time.value.branchId && (this.chosenBranchId() || !this.doctor().branches.some((item) => item.id === this.time.value.branchId))) this.setBranch(id);
      });
    });
    effect(() => {
      const days = this.days();
      untracked(() => {
        if (!days.includes(this.time.value.appointmentDate!)) this.time.controls.appointmentDate.setValue(days[0] ?? '');
      });
    });
    this.watchSlots();
  }

  ngOnInit(): void {
    this.time.controls.appointmentDate.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.errorKey.set(''));
  }

  protected setBranch(id: number): void {
    this.dayIsChosen = false;
    this.time.patchValue({ branchId: id, timeSlot: null });
    if (this.step() === 2) this.step.set(1);
    this.result.set(null);
  }

  protected chooseDay(): void {
    this.dayIsChosen = true;
  }

  protected next(): void {
    if (this.time.invalid) return;
    this.errorKey.set('');
    this.step.set(2);
    this.focusTitle();
  }

  protected back(): void {
    this.step.set(1);
    this.focusTitle();
  }

  protected send(): void {
    this.patient.markAllAsTouched();
    if (this.patient.invalid) return focusFirstInvalid(this.host.nativeElement);
    if (this.preview() || this.sending()) return;

    this.sending.set(true);
    this.errorKey.set('');
    const { branchId, visitType, appointmentDate, timeSlot } = this.time.getRawValue();
    this.publicService
      .createBooking({ ...this.patient.getRawValue(), branchId, visitType, appointmentDate, timeSlot })
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: (result) => {
          this.result.set({ ...result, branchName: this.branch()!.name });
          this.focusTitle();
        },
        error: (error) => {
          const key = getApiErrorKey(error, 'PUBLIC.BOOKING_FAILED');
          if (TIME_ERRORS.test(key)) {
            this.time.controls.timeSlot.setValue(null);
            this.step.set(1);
            this.reload$.next();
          }
          this.errorKey.set(key);
        },
      });
  }

  protected again(): void {
    this.result.set(null);
    this.patient.reset();
    this.time.controls.timeSlot.setValue(null);
    this.step.set(1);
    this.reload$.next();
    this.focusTitle();
  }

  protected isConfirmed(result: PublicBookingResult): boolean {
    return result.status === AppointmentStatus.Confirmed;
  }

  protected retry(): void {
    this.reload$.next();
  }

  // Each step replaces the last one, so the focus moves with it
  private focusTitle(): void {
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.panel')?.focus());
  }

  private watchSlots(): void {
    const { branchId, appointmentDate, visitType } = this.time.controls;
    combineLatest([
      toObservable(this.slug),
      branchId.valueChanges.pipe(startWith(null)),
      appointmentDate.valueChanges.pipe(startWith(null)),
      visitType.valueChanges.pipe(startWith(null)),
      this.reload$.pipe(startWith(null)),
    ])
      .pipe(
        map(() => this.time.getRawValue()),
        tap(({ appointmentDate: day }) => {
          this.failed.set(false);
          this.loading.set(!!day);
          if (!day) this.slots.set([]);
        }),
        filter((value) => !!value.branchId && !!value.appointmentDate),
        switchMap((value) =>
          this.publicService.getAvailableSlots(this.slug(), value.branchId, value.appointmentDate, value.visitType).pipe(
            catchError(() => {
              this.failed.set(true);
              return of<string[]>([]);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((slots) => {
        const { timeSlot, appointmentDate: day } = this.time.getRawValue();
        if (timeSlot && !this.failed() && !slots.includes(timeSlot)) this.time.controls.timeSlot.setValue(null);

        const nextDay = this.days()[this.days().indexOf(day) + 1];
        if (!slots.length && !this.failed() && !this.dayIsChosen && nextDay) {
          this.time.controls.appointmentDate.setValue(nextDay);
          return;
        }
        this.slots.set(slots);
        this.loading.set(false);
      });
  }
}
