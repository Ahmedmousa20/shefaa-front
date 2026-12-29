import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, finalize, switchMap, tap } from 'rxjs';
import { InputText } from 'primeng/inputtext';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { AuthService } from '@/services/auth/auth.service';
import { DoctorSettingService } from '@/services/clinic/doctor-setting.service';
import { DoctorService } from '@/services/clinic/doctor.service';
import { ConfirmationService } from '@/services/shared/confirmation.service';
import { PublicUrlService } from '@/services/shared/public-url.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { CopyButtonComponent } from '@/shared/copy-button/copy-button.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { getApiErrorKey } from '@/utils/api-response';
import { domainName, pageSlug } from '@/utils/validators';

@Component({
  selector: 'app-tab-link-domain',
  imports: [FormsModule, ReactiveFormsModule, TranslatePipe, InputText, CopyButtonComponent, FormFieldComponent],
  templateUrl: './tab-link-domain.component.html',
  styleUrl: './tab-link-domain.component.scss',
})
export class TabLinkDomainComponent {
  private authService = inject(AuthService);
  private confirmation = inject(ConfirmationService);
  private doctorService = inject(DoctorService);
  private settingService = inject(DoctorSettingService);
  private toast = inject(ToastService);
  protected readonly urls = inject(PublicUrlService);

  private user = toSignal(this.authService.user$);
  protected readonly savedSlug = computed(() => this.user()?.slug ?? '');
  protected readonly pageUrl = computed(() => this.urls.pageUrl(this.savedSlug()));
  protected readonly slug = new FormControl(this.savedSlug(), { nonNullable: true, validators: [Validators.required, pageSlug] });
  protected readonly savingSlug = signal(false);

  protected readonly domain = new FormControl('', { nonNullable: true, validators: [domainName] });
  protected readonly savedDomain = signal('');
  protected readonly savingDomain = signal(false);

  constructor() {
    this.settingService.getDomain().subscribe({
      next: ({ customDomain }) => this.showDomain(customDomain),
      error: (error) => this.fail(error),
    });
  }

  protected onSlugInput(): void {
    const value = this.slug.value.toLowerCase().replace(/\s+/g, '-');
    if (value !== this.slug.value) this.slug.setValue(value);
    this.slug.markAsTouched();
  }

  // Everyone who has the old link loses it, so the doctor confirms first
  protected saveSlug(): void {
    if (this.slug.invalid || this.slug.value === this.savedSlug()) return;
    this.confirmation
      .open({ messages: ['SETTINGS.SLUG_CONFIRM'], confirmText: 'SETTINGS.CHANGE_LINK', cancelText: 'COMMON.BACK' })
      .afterClosed()
      .pipe(
        filter((result) => result === DIALOG_ENUM.OK),
        tap(() => this.savingSlug.set(true)),
        switchMap(() => this.doctorService.saveSlug(this.slug.value).pipe(finalize(() => this.savingSlug.set(false))))
      )
      .subscribe({
        next: (slug) => {
          this.authService.updateUser({ slug });
          this.toast.show('success', 'SETTINGS.SLUG_SAVED');
        },
        error: (error) => this.fail(error),
      });
  }

  protected saveDomain(): void {
    this.domain.markAsTouched();
    if (this.domain.invalid) return;
    this.savingDomain.set(true);
    this.settingService
      .saveDomain({ customDomain: this.domain.value.trim() || null })
      .pipe(finalize(() => this.savingDomain.set(false)))
      .subscribe({
        next: ({ customDomain }) => {
          this.showDomain(customDomain);
          this.toast.show('success', 'COMMON.SAVED_SUCCESSFULLY');
        },
        error: (error) => this.fail(error),
      });
  }

  private showDomain(domain?: string | null): void {
    this.savedDomain.set(domain ?? '');
    this.domain.setValue(domain ?? '');
  }

  private fail(error: unknown): void {
    this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED'));
  }
}
