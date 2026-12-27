import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '@/services/shared/language.service';

// Pictures of the sample doctor's page (/sample/basic) in a browser window and on a phone
@Component({
  selector: 'app-device-mockup',
  imports: [TranslatePipe],
  templateUrl: './device-mockup.component.html',
  styleUrl: './device-mockup.component.scss',
})
export class DeviceMockupComponent {
  readonly template = input('basic');
  private language = toSignal(inject(LanguageService).languageChanged$);
  protected readonly image = computed(() => `assets/images/company/${this.template()}-${this.language()}`);
}
