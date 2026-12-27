import { Component, input } from '@angular/core';

// The doctor's photo, or a plain figure until there is one
@Component({
  selector: 'app-page-portrait',
  templateUrl: './page-portrait.component.html',
  styleUrl: './page-portrait.component.scss',
})
export class PagePortraitComponent {
  readonly photoUrl = input<string>();
  readonly name = input.required<string>();
}
