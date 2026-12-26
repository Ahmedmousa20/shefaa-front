import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ConfigService } from '@/services/config.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';

// Frame of the sign-in and sign-up pages: the form beside a panel about the product
@Component({
  selector: 'app-auth-layout',
  imports: [RouterLink, RouterOutlet, TranslatePipe, BrandLogoComponent, LanguageSwitchComponent],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {
  private support = inject(ConfigService).CONFIG.SUPPORT_WHATSAPP;

  protected readonly supportUrl = this.support ? `https://wa.me/${this.support}` : null;
  protected readonly points = ['AUTH.LEFT_SIDE_1', 'AUTH.LEFT_SIDE_2', 'AUTH.LEFT_SIDE_3'];
}
