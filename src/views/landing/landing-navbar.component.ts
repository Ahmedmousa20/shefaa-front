import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';

@Component({
  selector: 'app-landing-navbar',
  imports: [RouterLink, TranslatePipe, LanguageSwitchComponent],
  templateUrl: './landing-navbar.component.html',
  styleUrl: './landing-navbar.component.scss',
})
export class LandingNavbarComponent {}
