import { Component, ElementRef, inject, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { PublicPageSection } from '@/models/public/public-doctor-profile';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { EditorCardComponent } from '../editor-card/editor-card.component';

// Always on the page. The API refuses to hide them too.
const REQUIRED_SECTIONS = ['hero', 'booking'];

@Component({
  selector: 'app-section-list',
  imports: [FormsModule, TranslatePipe, LocaleNumberPipe, ToggleSwitch, EditorCardComponent],
  templateUrl: './section-list.component.html',
  styleUrl: './section-list.component.scss',
})
export class SectionListComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private translate = inject(TranslateService);

  readonly sections = model.required<PublicPageSection[]>();
  // Read out after a move
  protected readonly status = signal('');

  protected isRequired(key: string): boolean {
    return REQUIRED_SECTIONS.includes(key);
  }

  protected toggle(key: string, isEnabled: boolean): void {
    this.sections.update((sections) => sections.map((section) => (section.sectionKey === key ? { ...section, isEnabled } : section)));
  }

  protected move(index: number, step: 1 | -1): void {
    const sections = [...this.sections()];
    const [section] = sections.splice(index, 1);
    sections.splice(index + step, 0, section);
    this.sections.set(sections);

    const name = this.translate.instant(`PROFILE_PAGE.SECTION_${section.sectionKey.toUpperCase()}`);
    this.status.set(this.translate.instant('PROFILE_PAGE.MOVED', { name, place: index + step + 1 }));
    // The row moved, so the focus follows it. At the end of the list only the other arrow is left.
    setTimeout(() => {
      const arrows = this.host.nativeElement.querySelectorAll<HTMLButtonElement>(`[data-section="${section.sectionKey}"] button.arrow`);
      const arrow = arrows[step === -1 ? 0 : 1];
      (arrow.disabled ? arrows[step === -1 ? 1 : 0] : arrow).focus();
    });
  }
}
