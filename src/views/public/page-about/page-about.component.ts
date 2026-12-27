import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PublicDoctorProfile, PublicPageText } from '@/models/public/public-doctor-profile';
import { PagePortraitComponent } from '../page-portrait/page-portrait.component';

@Component({
  selector: 'app-page-about',
  imports: [TranslatePipe, PagePortraitComponent],
  templateUrl: './page-about.component.html',
  styleUrl: './page-about.component.scss',
})
export class PageAboutComponent {
  readonly doctor = input.required<PublicDoctorProfile>();
  readonly specialty = input.required<string>();
  readonly text = input.required<PublicPageText>();
}
