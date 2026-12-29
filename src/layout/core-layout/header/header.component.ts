import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { InitialsPipe } from '@/pipes/initials.pipe';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { ClinicDialogsService } from '@/services/clinic/clinic-dialogs.service';
import { SharedService } from '@/services/shared.service';
import { ThemeService } from '@/services/shared/theme.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';
import { PatientSearchComponent } from '@/shared/patient-search/patient-search.component';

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
  private router = inject(Router);
  protected readonly dialogs = inject(ClinicDialogsService);
  protected readonly theme = inject(ThemeService);

  protected readonly user = toSignal(this.authService.user$);
  protected readonly isAdmin = this.authService.isAdmin();
  protected readonly isDoctor = this.authService.isDoctor();

  protected get today(): Date {
    return new Date();
  }

  protected openPatients(search: string): void {
    this.router.navigate(['/dashboard/patients'], { queryParams: { search } });
  }

  protected toggleSideMenu(): void {
    this.sharedService.toggleSideMenu();
  }
}
