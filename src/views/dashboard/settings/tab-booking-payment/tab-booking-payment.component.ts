import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, concatMap, debounceTime, EMPTY, filter, forkJoin, map, Subject } from 'rxjs';
import { InputText } from 'primeng/inputtext';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { PrescriptionBranding } from '@/enums/prescription-branding.enum';
import { BookingSettings, DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { getApiErrorKey } from '@/utils/api-response';
import { mobileNumber, wholeNumber } from '@/utils/validators';

// Every change here is saved by itself: a switch at once, a field when the cursor leaves it
@Component({
  selector: 'app-tab-booking-payment',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, ToggleSwitch,
    EmptyStateComponent, FormFieldComponent, ListSkeletonComponent,
  ],
  templateUrl: './tab-booking-payment.component.html',
  styleUrl: './tab-booking-payment.component.scss',
})
export class TabBookingPaymentComponent {
  private settingService = inject(DoctorSettingService);
  private toast = inject(ToastService);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    autoConfirmOnline: false,
    bookingWindowDays: [14, { validators: [Validators.required, Validators.min(1), Validators.max(90), wholeNumber], updateOn: 'blur' }],
    notifyMobile: ['', { validators: [mobileNumber], updateOn: 'blur' }],
    acceptCash: true,
    acceptElectronic: true,
  });
  protected readonly loaded = signal(false);
  protected readonly failed = signal(false);
  protected readonly saved = signal<BookingSettings | null>(null);
  // The only method left on can't be turned off
  protected readonly cashLocked = computed(() => !!this.saved() && !this.saved()!.acceptElectronic);
  protected readonly electronicLocked = computed(() => !!this.saved() && !this.saved()!.acceptCash);

  protected readonly brandings = [
    { value: PrescriptionBranding.Doctor, title: 'SETTINGS.BRANDING_DOCTOR', description: 'SETTINGS.BRANDING_DOCTOR_DESC' },
    { value: PrescriptionBranding.Platform, title: 'SETTINGS.BRANDING_SHEFAA', description: 'SETTINGS.BRANDING_SHEFAA_DESC' },
  ];
  protected readonly branding = signal(PrescriptionBranding.Doctor);
  protected readonly platform = PrescriptionBranding.Platform;
  private branding$ = new Subject<PrescriptionBranding>();

  constructor() {
    this.load();

    this.form.valueChanges
      .pipe(
        debounceTime(300),
        filter(() => this.loaded() && this.form.valid),
        map(() => this.value()),
        filter((settings) => JSON.stringify(settings) !== JSON.stringify(this.saved())),
        // One after the other, so an earlier answer never undoes a later change
        concatMap((settings) =>
          this.settingService.saveBooking(settings).pipe(
            catchError((error) => {
              this.fail(error);
              this.show(this.saved()!);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((settings) => {
        this.show(settings);
        this.toast.show('success', 'COMMON.SAVED_SUCCESSFULLY');
      });

    this.branding$
      .pipe(
        concatMap((brandingType) => {
          const previous = this.branding();
          this.branding.set(brandingType);
          return this.settingService.savePrescription({ brandingType }).pipe(
            catchError((error) => {
              this.fail(error);
              this.branding.set(previous);
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe(() => this.toast.show('success', 'COMMON.SAVED_SUCCESSFULLY'));
  }

  protected load(): void {
    this.failed.set(false);
    forkJoin({ booking: this.settingService.getBooking(), prescription: this.settingService.getPrescription() }).subscribe({
      next: ({ booking, prescription }) => {
        this.show(booking);
        this.branding.set(prescription.brandingType);
        this.loaded.set(true);
      },
      error: () => this.failed.set(true),
    });
  }

  protected chooseBranding(value: PrescriptionBranding): void {
    this.branding$.next(value);
  }

  private value(): BookingSettings {
    const { bookingWindowDays, notifyMobile, ...switches } = this.form.getRawValue();
    return { ...switches, bookingWindowDays: Number(bookingWindowDays), notifyMobile: notifyMobile.trim() || null };
  }

  private show(settings: BookingSettings): void {
    this.form.setValue(
      {
        autoConfirmOnline: settings.autoConfirmOnline,
        bookingWindowDays: settings.bookingWindowDays,
        notifyMobile: settings.notifyMobile ?? '',
        acceptCash: settings.acceptCash,
        acceptElectronic: settings.acceptElectronic,
      },
      { emitEvent: false }
    );
    this.saved.set(this.value());
  }

  private fail(error: unknown): void {
    this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }
}
