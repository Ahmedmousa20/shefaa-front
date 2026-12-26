import { Component, inject } from '@angular/core';
import { SharedService } from '@/services/shared.service';
import { AuthService } from '@/services/auth/auth.service';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';

@Component({
  selector: 'app-header',
  imports: [TranslatePipe, LanguageSwitchComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  sharedService = inject(SharedService);
  authService = inject(AuthService);

  getName(): string {
    return this.authService.getUser().value?.displayName ?? '';
  }

  toggleSideMenu() {
    this.sharedService.toggleSideMenu();
  }
}
