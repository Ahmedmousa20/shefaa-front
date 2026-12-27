import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize, forkJoin } from 'rxjs';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Doctor } from '@/models/clinic/doctor/doctor';
import { Specialty } from '@/models/clinic/lookup/specialty';
import { InitialsPipe } from '@/pipes/initials.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { DoctorService } from '@/services/clinic/doctor.service';
import { SpecialtyService } from '@/services/clinic/lookup/specialty.service';
import { LanguageService } from '@/services/shared/language.service';
import { PublicUrlService } from '@/services/shared/public-url.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { TagInputComponent } from '@/shared/tag-input/tag-input.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { doctorPhotoError } from '@/utils/image-file';

// What patients read about the doctor, on the public page and the prescription
@Component({
  selector: 'app-tab-profile',
  imports: [
    ReactiveFormsModule, TranslatePipe, InputText, Select, Textarea, InitialsPipe,
    EmptyStateComponent, FormFieldComponent, ListSkeletonComponent, TagInputComponent,
  ],
  templateUrl: './tab-profile.component.html',
  styleUrl: './tab-profile.component.scss',
})
export class TabProfileComponent {
  private fb = inject(FormBuilder);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private authService = inject(AuthService);
  private doctorService = inject(DoctorService);
  private specialtyService = inject(SpecialtyService);
  private toast = inject(ToastService);
  private urls = inject(PublicUrlService);
  protected readonly language = inject(LanguageService);

  protected form?: FormGroup;
  protected readonly doctor = signal<Doctor | null>(null);
  protected readonly specialties = signal<Specialty[]>([]);
  protected readonly failed = signal(false);
  protected readonly saving = signal(false);
  protected readonly uploading = signal(false);
  protected readonly photoError = signal('');
  protected readonly pageUrl = computed(() => this.urls.pageUrl(this.doctor()?.slug ?? ''));

  constructor() {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    forkJoin({ doctor: this.doctorService.loadProfile(), specialties: this.specialtyService.load() }).subscribe({
      next: ({ doctor, specialties }) => {
        this.specialties.set(specialties.filter(({ isActive, id }) => isActive || id === doctor.fkSpecialtyId));
        this.form = this.fb.group(Object.assign(new Doctor(), doctor).buildForm());
        this.doctor.set(doctor);
      },
      error: () => this.failed.set(true),
    });
  }

  protected specialtyName(doctor: Doctor): string {
    return this.language.getCurrentLanguage() === 'ar' ? doctor.specialtyNameAr || doctor.specialtyName : doctor.specialtyName;
  }

  // The photo is saved at once, apart from the rest of the form
  protected uploadPhoto(field: HTMLInputElement): void {
    const file = field.files?.[0];
    // So that choosing the same file again is noticed
    field.value = '';
    if (!file) return;

    this.photoError.set(doctorPhotoError(file));
    if (this.photoError()) return;

    this.uploading.set(true);
    this.doctorService
      .uploadPhoto(file)
      .pipe(finalize(() => this.uploading.set(false)))
      .subscribe({
        next: (photoUrl) => {
          this.doctor.update((doctor) => Object.assign(new Doctor(), doctor, { photoUrl }));
          this.toast.show('success', 'SETTINGS.PHOTO_SAVED');
        },
        error: (error) => this.photoError.set(getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }

  protected save(): void {
    const form = this.form!;
    if (form.invalid) {
      form.markAllAsTouched();
      focusFirstInvalid(this.host.nativeElement);
      return;
    }

    this.saving.set(true);
    const value = form.getRawValue();
    this.doctorService
      .saveProfile({ ...value, id: this.doctor()!.id, yearsOfExperience: Number(value.yearsOfExperience ?? 0) })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (doctor) => {
          this.doctor.set(doctor);
          // Shows what the API made of it, such as digits typed in Arabic
          form.reset(this.fb.group(Object.assign(new Doctor(), doctor).buildForm()).getRawValue());
          this.authService.updateUser({
            displayName: doctor.displayName,
            specialtyName: doctor.specialtyName,
            specialtyNameAr: doctor.specialtyNameAr,
          });
          this.toast.show('success', 'COMMON.SAVED_SUCCESSFULLY');
        },
        error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }
}
