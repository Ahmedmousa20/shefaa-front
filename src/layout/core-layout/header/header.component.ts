import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { ViewModeEnum } from '@/enums/view-mode-enum';
import { Appointment } from '@/models/clinic/appointment';
import { InitialsPipe } from '@/pipes/initials.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { PlanUsageService } from '@/services/clinic/plan-usage.service';
import { SharedService } from '@/services/shared.service';
import { LanguageService } from '@/services/shared/language.service';
import { ThemeService } from '@/services/shared/theme.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';
import { PatientSearchComponent } from '../patient-search/patient-search.component';

@Component({
  selector: 'app-header',
  imports: [
    RouterLink, TranslatePipe, InitialsPipe, LocaleDatePipe,
    BrandLogoComponent, LanguageSwitchComponent, PatientSearchComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private sharedService = inject(SharedService);
  private authService = inject(AuthService);
  private planUsage = inject(PlanUsageService);
  private language = inject(LanguageService);
  private dialog = inject(MatDialog);
  protected readonly theme = inject(ThemeService);

  protected readonly user = toSignal(this.authService.user$);
  protected readonly isAdmin = this.authService.isAdmin();
  protected readonly isDoctor = this.authService.isDoctor();

  protected get today(): Date {
    return new Date();
  }

  protected toggleSideMenu(): void {
    this.sharedService.toggleSideMenu();
  }

  // The booking form is loaded on first use
  protected async newBooking(): Promise<void> {
    const { AppointmentModalComponent } = await import(
      '@/views/dashboard/appointments/appointment-modal/appointment-modal.component'
    );
    this.dialog
      .open(AppointmentModalComponent, {
        data: { model: new Appointment(), viewMode: ViewModeEnum.CREATE },
        width: '100%',
        maxWidth: 'min(768px, calc(100vw - 24px))',
        disableClose: true,
        direction: this.language.getDirection(),
        ariaLabelledBy: 'editor-dialog-title',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result !== DIALOG_ENUM.OK) return;
        this.sharedService.bookingSaved$.next();
        this.planUsage.refresh();
      });
  }
}
