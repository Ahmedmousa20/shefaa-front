import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';

@Component({
  selector: 'app-auth',
  imports: [RouterOutlet, LanguageSwitchComponent],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {}
